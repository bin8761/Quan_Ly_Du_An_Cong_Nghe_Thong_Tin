export interface JwtConfig {
  issuer: string;
  audience: string;
  accessSecret: string;
  refreshSecret: string;
  accessExpiresIn: string;
  refreshExpiresIn: string;
}

let cachedConfig: JwtConfig | null = null;

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined || value.trim() === "") {
    throw new Error(`[config] Missing environment variable: ${key}`);
  }

  return value;
}

export function getJwtConfig(): JwtConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  cachedConfig = {
    issuer: requireEnv("JWT_ISSUER", "BeverageHub"),
    audience: requireEnv("JWT_AUDIENCE", "beveragehub-app"),
    accessSecret: requireEnv("JWT_ACCESS_SECRET"),
    refreshSecret: requireEnv("JWT_REFRESH_SECRET"),
    accessExpiresIn: requireEnv("JWT_ACCESS_EXPIRES_IN", "15m"),
    refreshExpiresIn: requireEnv("JWT_REFRESH_EXPIRES_IN", "7d")
  };

  return cachedConfig;
}

export function resetJwtConfigCache(): void {
  cachedConfig = null;
}
