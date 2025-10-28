import { durationToMs } from "../utils/time";

export interface AuthConfig {
  bcryptSaltRounds: number;
  autoLoginOnRegister: boolean;
  sendWelcomeEmail: boolean;
  requireEmailVerification: boolean;
  lockoutMaxAttempts: number;
  lockoutDurationMs: number;
  resetTokenExpiresMs: number;
}

let cachedConfig: AuthConfig | null = null;

function parseBoolean(value: string | undefined, fallback = false): boolean {
  if (value === undefined) {
    return fallback;
  }

  const normalised = value.trim().toLowerCase();
  if (["true", "1", "yes", "y"].includes(normalised)) {
    return true;
  }

  if (["false", "0", "no", "n"].includes(normalised)) {
    return false;
  }

  return fallback;
}

function parseSaltRounds(value: string | undefined): number {
  if (!value) {
    return 12;
  }

  const parsed = Number(value);
  if (Number.isInteger(parsed) && parsed >= 4 && parsed <= 18) {
    return parsed;
  }

  console.warn(`[auth-config] Invalid BCRYPT_SALT_ROUNDS value (${value}). Falling back to 12.`);
  return 12;
}

function parseMaxAttempts(value: string | undefined): number {
  if (!value) {
    return 5;
  }

  const parsed = Number(value);
  if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 20) {
    return parsed;
  }

  console.warn(`[auth-config] Invalid AUTH_LOCKOUT_MAX_ATTEMPTS value (${value}). Falling back to 5.`);
  return 5;
}

function parseLockoutDuration(value: string | undefined): number {
  const raw = value?.trim();
  if (!raw || raw.length === 0) {
    return 15 * 60 * 1000;
  }

  try {
    return durationToMs(raw);
  } catch (error) {
    console.warn(`[auth-config] Invalid AUTH_LOCKOUT_DURATION value (${raw}). Falling back to 15m.`, error);
    return 15 * 60 * 1000;
  }
}

function parseResetTokenTtl(value: string | undefined): number {
  const raw = value?.trim();
  if (!raw || raw.length === 0) {
    return 30 * 60 * 1000;
  }

  try {
    return durationToMs(raw);
  } catch (error) {
    console.warn(`[auth-config] Invalid AUTH_RESET_TOKEN_TTL value (${raw}). Falling back to 30m.`, error);
    return 30 * 60 * 1000;
  }
}

export function getAuthConfig(): AuthConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  cachedConfig = {
    bcryptSaltRounds: parseSaltRounds(process.env.BCRYPT_SALT_ROUNDS),
    autoLoginOnRegister: parseBoolean(process.env.AUTH_REGISTER_AUTO_LOGIN, false),
    sendWelcomeEmail: parseBoolean(process.env.AUTH_SEND_WELCOME_EMAIL, false),
    requireEmailVerification: parseBoolean(process.env.AUTH_REQUIRE_EMAIL_VERIFICATION, false),
    lockoutMaxAttempts: parseMaxAttempts(process.env.AUTH_LOCKOUT_MAX_ATTEMPTS),
    lockoutDurationMs: parseLockoutDuration(process.env.AUTH_LOCKOUT_DURATION),
    resetTokenExpiresMs: parseResetTokenTtl(process.env.AUTH_RESET_TOKEN_TTL)
  };

  return cachedConfig;
}

export function resetAuthConfigCache(): void {
  cachedConfig = null;
}
