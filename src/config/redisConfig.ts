export interface RedisConfig {
  url: string;
}

let cachedConfig: RedisConfig | null = null;

export function getRedisConfig(): RedisConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  const url = process.env.REDIS_URL?.trim() || "redis://127.0.0.1:6379";

  cachedConfig = {
    url
  };

  return cachedConfig;
}

export function resetRedisConfigCache(): void {
  cachedConfig = null;
}
