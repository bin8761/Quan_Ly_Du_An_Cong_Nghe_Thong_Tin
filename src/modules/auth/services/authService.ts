import bcrypt from "bcrypt";
import { Prisma, Role } from "@prisma/client";
import { randomUUID, randomBytes, createHash } from "crypto";
import prisma from "../../../lib/prisma";
import { getAuthConfig } from "../../../config/authConfig";
import { getJwtConfig } from "../../../config/jwtConfig";
import { durationToMs } from "../../../utils/time";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  JwtExpiredError,
  type AccessTokenPayload,
  type RefreshTokenPayload,
} from "../../../utils/jwt";

import { recordFailedAttempt, clearLockout, isLocked } from "../utils/lockout";
import type {
  RegisterInput,
  LoginInput,
  RefreshInput,
  LogoutInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  ChangePasswordInput,
} from "../validation";

import {
  enqueueWelcomeEmail,
  enqueuePasswordResetEmail,
} from "../../email/emailQueue";
import { recordAuditLog } from "./auditLogService";
import {
  EmailAlreadyExistsError,
  InvalidCredentialsError,
  AccountLockedError,
  RefreshTokenInvalidError,
  RefreshTokenExpiredError,
  ResetTokenInvalidError,
  ResetTokenExpiredError,
  ResetTokenConsumedError,
  CurrentPasswordMismatchError,
} from "../errors";

import { logger } from "../../../logger";
import { timingSafeEqualString } from "../../../utils/security";

export interface RegisterContext {
  ip?: string | null;
  userAgent?: string | null;
}

export interface LoginContext extends RegisterContext {}

type PrismaClientLike = Prisma.TransactionClient | typeof prisma;

interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
}

export interface RegisterResult {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    role: Role;
    createdAt: Date;
    updatedAt: Date;
  };
  tokens?: SessionTokens;
  queuedWelcomeEmail: boolean;
  requiresEmailVerification: boolean;
}

export interface LoginResult {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    role: Role;
    createdAt: Date;
    updatedAt: Date;
  };
  tokens: SessionTokens;
}

export interface ForgotPasswordResult {
  queued: boolean;
  expiresAt?: Date;
}

const authLogger = logger.child({ module: "auth-service" });

function logMeta(
  context: RegisterContext | undefined,
  extra: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    ip: context?.ip ?? "unknown",
    userAgent: context?.userAgent ?? "unknown",
    ...extra,
  };
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function generateResetToken(): { token: string; tokenHash: string } {
  const token = randomBytes(48).toString("hex");
  const tokenHash = hashToken(token);
  return { token, tokenHash };
}

function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

function cleanFullName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

async function issueSessionTokens(
  client: PrismaClientLike,
  user: { id: string; email: string; role: Role },
  context: RegisterContext,
  refreshExpiresIn: string,
): Promise<SessionTokens> {
  const tokenId = randomUUID();
  const accessPayload: AccessTokenPayload = {
    sub: user.id,
    role: user.role,
    email: user.email,
  };
  const refreshPayload: RefreshTokenPayload = {
    sub: user.id,
    tokenId,
  };
  const accessToken = signAccessToken(accessPayload);
  const refreshToken = signRefreshToken(refreshPayload);
  const refreshExpiresMs = durationToMs(refreshExpiresIn);
  const refreshExpiresAt = new Date(Date.now() + refreshExpiresMs);
  await client.refreshToken.create({
    data: {
      id: tokenId,
      userId: user.id,
      token: refreshToken,
      expiresAt: refreshExpiresAt,
      issuedAt: new Date(),
      userAgent: context.userAgent ?? null,
      ipAddress: context.ip ?? null,
    },
  });
  return {
    accessToken,
    refreshToken,
    expiresAt: refreshExpiresAt,
  };
}

export async function register(
  input: RegisterInput,
  context: RegisterContext = {},
): Promise<RegisterResult> {
  const authConfig = getAuthConfig();
  const jwtConfig = getJwtConfig();
  const email = normaliseEmail(input.email);
  const fullName = cleanFullName(input.fullName);
  const phone = input.phone?.trim() ?? null;
  const existing = await prisma.user.findUnique({
    where: { email },
  });
  if (existing) {
    authLogger.warn(
      "auth.register.failed",
      logMeta(context, { reason: "email_exists", email }),
    );
    throw new EmailAlreadyExistsError();
  }
  try {
    const passwordHash = await bcrypt.hash(
      input.password,
      authConfig.bcryptSaltRounds,
    );
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        phone,
        role: Role.CUSTOMER,
        failedAttempts: 0,
        lockedUntil: null,
      },
    });
    let tokens: SessionTokens | undefined;
    if (authConfig.autoLoginOnRegister) {
      tokens = await issueSessionTokens(
        prisma,
        user,
        context,
        jwtConfig.refreshExpiresIn,
      );
    }
    let queuedWelcomeEmail = false;
    if (authConfig.sendWelcomeEmail || authConfig.requireEmailVerification) {
      await enqueueWelcomeEmail({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
      });
      queuedWelcomeEmail = true;
    }
    authLogger.info(
      "auth.register.success",
      logMeta(context, {
        userId: user.id,
        email: user.email,
        queuedWelcomeEmail,
        autoLogin: Boolean(tokens),
      }),
    );

    await recordAuditLog({
      eventType: "auth.register.success",
      userId: user.id,
      ipAddress: context.ip ?? null,
      userAgent: context.userAgent ?? null,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      tokens,
      queuedWelcomeEmail,
      requiresEmailVerification: authConfig.requireEmailVerification,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new EmailAlreadyExistsError();
    }
    throw error;
  }
}

export async function login(
  input: LoginInput,
  context: LoginContext = {},
): Promise<LoginResult> {
  const authConfig = getAuthConfig();
  const jwtConfig = getJwtConfig();
  const email = normaliseEmail(input.email);
  const userRecord = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      passwordHash: true,
      failedAttempts: true,
      lockedUntil: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!userRecord) {
    authLogger.warn(
      "auth.login.failed",
      logMeta(context, { reason: "user_not_found", email }),
    );
    throw new InvalidCredentialsError();
  }
  const lockoutState = {
    failedAttempts: userRecord.failedAttempts,
    lockedUntil: userRecord.lockedUntil,
  };
  if (isLocked(lockoutState)) {
    authLogger.warn(
      "auth.login.blocked",
      logMeta(context, {
        userId: userRecord.id,
        lockedUntil: userRecord.lockedUntil
          ? userRecord.lockedUntil.toISOString()
          : null,
      }),
    );
    throw new AccountLockedError(userRecord.lockedUntil!);
  }
  const passwordMatches = await bcrypt.compare(
    input.password,
    userRecord.passwordHash,
  );
  if (!passwordMatches) {
    const lockoutResult = recordFailedAttempt(lockoutState, {
      maxAttempts: authConfig.lockoutMaxAttempts,
      lockoutMs: authConfig.lockoutDurationMs,
    });
    await prisma.user.update({
      where: { id: userRecord.id },
      data: {
        failedAttempts: { set: lockoutResult.failedAttempts },
        lockedUntil: { set: lockoutResult.lockedUntil },
      },
    });
    if (lockoutResult.lockedJustNow && lockoutResult.lockedUntil) {
      authLogger.warn(
        "auth.login.locked",
        logMeta(context, {
          userId: userRecord.id,
          lockedUntil: lockoutResult.lockedUntil
            ? lockoutResult.lockedUntil.toISOString()
            : null,
        }),
      );
      await recordAuditLog({
        eventType: "account.locked",
        userId: userRecord.id,
        ipAddress: context.ip ?? null,
        userAgent: context.userAgent ?? null,
        metadata: {
          lockedUntil: lockoutResult.lockedUntil?.toISOString() ?? null,
          failedAttempts: lockoutResult.failedAttempts,
        },
      });
      throw new AccountLockedError(lockoutResult.lockedUntil);
    }
    authLogger.warn(
      "auth.login.failed",
      logMeta(context, {
        reason: "invalid_password",
        userId: userRecord.id,
        failedAttempts: lockoutResult.failedAttempts,
      }),
    );

    await recordAuditLog({
      eventType: "auth.login.failed",
      userId: userRecord.id,
      ipAddress: context.ip ?? null,
      userAgent: context.userAgent ?? null,
      metadata: { reason: "invalid_password", failedAttempts: lockoutResult.failedAttempts },
    });

    throw new InvalidCredentialsError();
  }
  const resetState = clearLockout();
  const { tokens, user } = await prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.update({
      where: { id: userRecord.id },
      data: {
        failedAttempts: { set: resetState.failedAttempts },
        lockedUntil: { set: resetState.lockedUntil },
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    const sessionTokens = await issueSessionTokens(
      tx,
      updatedUser,
      context,
      jwtConfig.refreshExpiresIn,
    );
    return { tokens: sessionTokens, user: updatedUser };
  });
  authLogger.info(
    "auth.login.success",
    logMeta(context, {
      userId: user.id,
      email: user.email,
    }),
  );

  await recordAuditLog({
    eventType: "auth.login.success",
    userId: user.id,
    ipAddress: context.ip ?? null,
    userAgent: context.userAgent ?? null,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: userRecord.phone,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    tokens,
  };
}

export async function refreshSession(
  input: RefreshInput,
  context: LoginContext = {},
): Promise<LoginResult> {
  const jwtConfig = getJwtConfig();
  let payload;
  try {
    payload = verifyRefreshToken(input.refreshToken);
  } catch (error) {
    if (error instanceof JwtExpiredError) {
      throw new RefreshTokenExpiredError();
    }
    throw new RefreshTokenInvalidError();
  }
  if (!payload.sub || !payload.tokenId) {
    throw new RefreshTokenInvalidError();
  }
  const tokenRecord = await prisma.refreshToken.findUnique({
    where: { id: payload.tokenId },
    select: {
      id: true,
      token: true,
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });
  if (!tokenRecord) {
    authLogger.warn(
      "auth.refresh.failed",
      logMeta(context, { reason: "token_not_found", tokenId: payload.tokenId }),
    );
    throw new RefreshTokenInvalidError();
  }
  if (!timingSafeEqualString(tokenRecord.token, input.refreshToken)) {
    await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });
    authLogger.warn(
      "auth.refresh.failed",
      logMeta(context, { reason: "token_mismatch", tokenId: tokenRecord.id }),
    );
    throw new RefreshTokenInvalidError();
  }
  if (tokenRecord.revokedAt) {
    await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });
    authLogger.warn(
      "auth.refresh.failed",
      logMeta(context, { reason: "token_revoked", tokenId: tokenRecord.id }),
    );
    throw new RefreshTokenInvalidError();
  }
  if (tokenRecord.expiresAt.getTime() <= Date.now()) {
    await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });
    authLogger.warn(
      "auth.refresh.failed",
      logMeta(context, { reason: "token_expired", tokenId: tokenRecord.id }),
    );
    throw new RefreshTokenExpiredError();
  }
  const userFromToken = tokenRecord.user;
  const { tokens } = await prisma.$transaction(async (tx) => {
    await tx.refreshToken.delete({ where: { id: tokenRecord.id } });
    const sessionTokens = await issueSessionTokens(
      tx,
      userFromToken,
      context,
      jwtConfig.refreshExpiresIn,
    );
    return { tokens: sessionTokens };
  });
  authLogger.info(
    "auth.refresh.success",
    logMeta(context, {
      userId: userFromToken.id,
      email: userFromToken.email,
    }),
  );
  return {
    user: {
      id: userFromToken.id,
      email: userFromToken.email,
      fullName: userFromToken.fullName,
      phone: userFromToken.phone,
      role: userFromToken.role,
      createdAt: userFromToken.createdAt,
      updatedAt: userFromToken.updatedAt,
    },
    tokens,
  };
}

export async function requestPasswordReset(
  input: ForgotPasswordInput,
  context: LoginContext = {},
): Promise<ForgotPasswordResult> {
  const authConfig = getAuthConfig();
  const email = normaliseEmail(input.email);
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      fullName: true,
    },
  });
  if (!user) {
    authLogger.info(
      "auth.password-reset.request.unknown-email",
      logMeta(context, { email }),
    );
    return { queued: false };
  }
  const { token, tokenHash } = generateResetToken();
  const expiresAt = new Date(Date.now() + authConfig.resetTokenExpiresMs);
  await prisma.$transaction(async (tx) => {
    await tx.passwordResetToken.deleteMany({
      where: {
        userId: user.id,
      },
    });
    await tx.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });
  });
  await enqueuePasswordResetEmail({
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    token,
    expiresAt,
  });
  authLogger.info(
    "auth.password-reset.request.created",
    logMeta(context, {
      userId: user.id,
      email: user.email,
      expiresAt: expiresAt.toISOString(),
    }),
  );
  return {
    queued: true,
    expiresAt,
  };
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
  context: LoginContext = {},
): Promise<LoginResult> {
  const authConfig = getAuthConfig();
  const jwtConfig = getJwtConfig();
  const userRecord = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      passwordHash: true,
      failedAttempts: true,
      lockedUntil: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!userRecord) {
    throw new InvalidCredentialsError();
  }
  const lockoutState = {
    failedAttempts: userRecord.failedAttempts,
    lockedUntil: userRecord.lockedUntil,
  };
  if (isLocked(lockoutState)) {
    throw new AccountLockedError(userRecord.lockedUntil!);
  }
  const matches = await bcrypt.compare(
    input.currentPassword,
    userRecord.passwordHash,
  );
  if (!matches) {
    throw new CurrentPasswordMismatchError();
  }
  const newPasswordHash = await bcrypt.hash(
    input.newPassword,
    authConfig.bcryptSaltRounds,
  );
  const rotationAt = new Date();
  const resetState = clearLockout();
  const { tokens, user } = await prisma.$transaction(async (tx) => {
    await tx.refreshToken.updateMany({
      where: {
        userId: userRecord.id,
        revokedAt: null,
      },
      data: { revokedAt: rotationAt },
    });
    const updatedUser = await tx.user.update({
      where: { id: userRecord.id },
      data: {
        passwordHash: newPasswordHash,
        failedAttempts: { set: resetState.failedAttempts },
        lockedUntil: { set: resetState.lockedUntil },
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    const sessionTokens = await issueSessionTokens(
      tx,
      updatedUser,
      context,
      jwtConfig.refreshExpiresIn,
    );
    return { tokens: sessionTokens, user: updatedUser };
  });
  authLogger.info(
    "auth.password.change.success",
    logMeta(context, {
      userId: user.id,
      email: user.email,
    }),
  );

  await recordAuditLog({
    eventType: "password.change",
    userId: user.id,
    ipAddress: context.ip ?? null,
    userAgent: context.userAgent ?? null,
    metadata: { method: "self_service" },
  });
  return {
    user,
    tokens,
  };
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const authConfig = getAuthConfig();
  const tokenHash = hashToken(input.token);
  const now = new Date();
  const tokenRecord = await prisma.passwordResetToken.findFirst({
    where: { tokenHash },
    select: {
      id: true,
      userId: true,
      tokenHash: true,
      expiresAt: true,
      consumedAt: true,
    },
  });
  if (!tokenRecord) {
    authLogger.warn(
      "auth.password.reset.failed",
      logMeta(undefined, { reason: "token_not_found" }),
    );
    throw new ResetTokenInvalidError();
  }
  if (!timingSafeEqualString(tokenRecord.tokenHash, tokenHash, "hex")) {
    authLogger.warn(
      "auth.password.reset.failed",
      logMeta(undefined, {
        reason: "token_hash_mismatch",
        tokenId: tokenRecord.id,
        userId: tokenRecord.userId,
      }),
    );
    throw new ResetTokenInvalidError();
  }
  if (tokenRecord.consumedAt) {
    authLogger.warn(
      "auth.password.reset.failed",
      logMeta(undefined, {
        reason: "token_consumed",
        tokenId: tokenRecord.id,
        userId: tokenRecord.userId,
      }),
    );
    throw new ResetTokenConsumedError();
  }
  if (tokenRecord.expiresAt.getTime() <= now.getTime()) {
    await prisma.passwordResetToken.update({
      where: { id: tokenRecord.id },
      data: { consumedAt: now },
    });
    authLogger.warn(
      "auth.password.reset.failed",
      logMeta(undefined, {
        reason: "token_expired",
        tokenId: tokenRecord.id,
        userId: tokenRecord.userId,
      }),
    );
    throw new ResetTokenExpiredError();
  }
  const newPasswordHash = await bcrypt.hash(
    input.newPassword,
    authConfig.bcryptSaltRounds,
  );
  const resetState = clearLockout();
  await prisma.$transaction(async (tx) => {
    await tx.passwordResetToken.update({
      where: { id: tokenRecord.id },
      data: { consumedAt: now },
    });
    await tx.user.update({
      where: { id: tokenRecord.userId },
      data: {
        passwordHash: newPasswordHash,
        failedAttempts: { set: resetState.failedAttempts },
        lockedUntil: { set: resetState.lockedUntil },
      },
    });
    await tx.refreshToken.updateMany({
      where: {
        userId: tokenRecord.userId,
        revokedAt: null,
      },
      data: { revokedAt: now },
    });
  });
  authLogger.info(
    "auth.password.reset.success",
    logMeta(undefined, { userId: tokenRecord.userId }),
  );

  await recordAuditLog({
    eventType: "password.reset",
    userId: tokenRecord.userId,
    metadata: { method: "reset_token" },
  });
}

export interface LogoutResult {
  revokedCount: number;
}

export async function logout(
  userId: string,
  input: LogoutInput,
  context: LoginContext = {},
): Promise<LogoutResult> {
  const now = new Date();
  if (input.all) {
    const update = await prisma.refreshToken.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: now,
      },
    });
    authLogger.info(
      "auth.logout.all",
      logMeta(context, { userId, revokedCount: update.count }),
    );

    await recordAuditLog({
      eventType: "auth.logout",
      userId,
      ipAddress: context.ip ?? null,
      userAgent: context.userAgent ?? null,
      metadata: { all: true, revokedCount: update.count },
    });

    return {
      revokedCount: update.count,
    };
  }
  const identifier = input.refreshToken?.trim();
  if (!identifier) {
    throw new RefreshTokenInvalidError();
  }
  const identifierType = /^[0-9a-fA-F-]{36}$/.test(identifier)
    ? "token_id"
    : "token_value";
  const tokenRecord = await prisma.refreshToken.findFirst({
    where: {
      userId,
      revokedAt: null,
      OR: [{ id: identifier }, { token: identifier }],
    },
  });
  if (!tokenRecord) {
    authLogger.warn(
      "auth.logout.failed",
      logMeta(context, { userId, reason: "token_not_found", identifierType }),
    );
    throw new RefreshTokenInvalidError();
  }
  await prisma.refreshToken.update({
    where: { id: tokenRecord.id },
    data: { revokedAt: now },
  });
  authLogger.info(
    "auth.logout.single",
    logMeta(context, { userId, tokenId: tokenRecord.id }),
  );

  await recordAuditLog({
    eventType: "auth.logout",
    userId,
    ipAddress: context.ip ?? null,
    userAgent: context.userAgent ?? null,
    metadata: { all: false },
  });

  return {
    revokedCount: 1,
  };
}
