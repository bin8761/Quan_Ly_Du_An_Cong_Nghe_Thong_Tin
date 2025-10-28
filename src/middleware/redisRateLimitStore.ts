import type { Store, IncrementResponse, Options } from "express-rate-limit";
import type IORedis from "ioredis";

interface RedisRateLimitStoreOptions {
  prefix?: string;
  windowMs: number;
}

export class RedisRateLimitStore implements Store {
  private readonly client: IORedis;
  private readonly windowMs: number;
  private readonly keyPrefix: string;
  public readonly localKeys = false;
  public readonly prefix?: string;

  constructor(client: IORedis, options: RedisRateLimitStoreOptions) {
    this.client = client;
    this.keyPrefix = options.prefix ?? "rate_limit";
    this.windowMs = options.windowMs;
    this.prefix = this.keyPrefix;
  }

  init?(_: Options): void {
    // No-op required by interface.
  }

  private namespacedKey(key: string): string {
    return `${this.keyPrefix}:${key}`;
  }

  async increment(key: string): Promise<IncrementResponse> {
    const namespaced = this.namespacedKey(key);
    const execResult = await this.client
      .multi()
      .incr(namespaced)
      .pttl(namespaced)
      .exec();

    if (!execResult) {
      throw new Error("[rate-limit] Failed to execute Redis transaction");
    }

    const [, counter] = execResult[0] as [unknown, number];
    const [, pttl] = execResult[1] as [unknown, number];

    let ttlMs = typeof pttl === "number" && pttl > 0 ? pttl : this.windowMs;
    if (pttl <= 0) {
      await this.client.pexpire(namespaced, this.windowMs);
      ttlMs = this.windowMs;
    }

    const resetTime = new Date(Date.now() + ttlMs);

    return {
      totalHits: counter,
      resetTime
    };
  }

  async decrement(key: string): Promise<void> {
    const namespaced = this.namespacedKey(key);
    const newValue = await this.client.decr(namespaced);

    if (newValue <= 0) {
      await this.client.del(namespaced);
    }
  }

  async resetKey(key: string): Promise<void> {
    await this.client.del(this.namespacedKey(key));
  }

  async get(key: string): Promise<IncrementResponse | undefined> {
    const namespaced = this.namespacedKey(key);
    const [count, ttl] = await Promise.all([
      this.client.get(namespaced),
      this.client.pttl(namespaced)
    ]);

    if (!count) {
      return undefined;
    }

    const totalHits = Number(count);
    if (!Number.isFinite(totalHits)) {
      return undefined;
    }

    const ttlMs = ttl > 0 ? ttl : 0;
    const resetTime = ttlMs > 0 ? new Date(Date.now() + ttlMs) : undefined;

    return {
      totalHits,
      resetTime
    };
  }

  async shutdown(): Promise<void> {
    // Connection lifecycle handled globally; nothing to do here.
  }
}
