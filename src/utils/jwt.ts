import jwt, { JsonWebTokenError, JwtPayload, NotBeforeError, SignOptions, TokenExpiredError } from "jsonwebtoken";
import { getJwtConfig } from "../config/jwtConfig";

export type AccessTokenPayload = JwtPayload & { sub: string; email?: string; role: string };
export type RefreshTokenPayload = JwtPayload & { sub: string; tokenId: string };

export class JwtError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = "JwtError";
  }
}

export class JwtVerificationError extends JwtError {
  constructor(message: string, cause?: unknown) {
    super(message, cause);
    this.name = "JwtVerificationError";
  }
}

export class JwtExpiredError extends JwtVerificationError {
  constructor(message: string, cause?: unknown) {
    super(message, cause);
    this.name = "JwtExpiredError";
  }
}

interface SignContext {
  secret: string;
  expiresIn: SignOptions["expiresIn"];
}

function signToken<T extends JwtPayload>(payload: T, context: SignContext, options?: SignOptions): string {
  const config = getJwtConfig();
  const mergedOptions: SignOptions = {
    issuer: config.issuer,
    audience: config.audience,
    expiresIn: context.expiresIn,
    ...options
  };

  return jwt.sign(payload, context.secret, mergedOptions);
}

function verifyToken<T extends JwtPayload>(token: string, secret: string): T {
  const config = getJwtConfig();

  try {
    return jwt.verify(token, secret, {
      issuer: config.issuer,
      audience: config.audience
    }) as T;
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      throw new JwtExpiredError("Token expired", error);
    }

    if (error instanceof NotBeforeError) {
      throw new JwtVerificationError("Token not active", error);
    }

    if (error instanceof JsonWebTokenError) {
      throw new JwtVerificationError("Token invalid", error);
    }

    throw new JwtVerificationError("Token verification failed", error);
  }
}

export function signAccessToken(payload: AccessTokenPayload, options?: SignOptions): string {
  const config = getJwtConfig();
  return signToken(payload, { secret: config.accessSecret, expiresIn: config.accessExpiresIn as SignOptions["expiresIn"] }, options);
}

export function signRefreshToken(payload: RefreshTokenPayload, options?: SignOptions): string {
  const config = getJwtConfig();
  return signToken(payload, { secret: config.refreshSecret, expiresIn: config.refreshExpiresIn as SignOptions["expiresIn"] }, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const config = getJwtConfig();
  return verifyToken<AccessTokenPayload>(token, config.accessSecret);
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const config = getJwtConfig();
  return verifyToken<RefreshTokenPayload>(token, config.refreshSecret);
}

export function decodeToken(token: string): JwtPayload | null {
  return jwt.decode(token, { json: true }) as JwtPayload | null;
}


