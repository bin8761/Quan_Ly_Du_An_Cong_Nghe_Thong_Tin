import rateLimit from "express-rate-limit";
import type { Request, Response, NextFunction } from "express";
import type { ValueDeterminingMiddleware, Options as RateLimitOptions, RateLimitInfo } from "express-rate-limit";
import { RedisRateLimitStore } from "./redisRateLimitStore";
import { getRedisClient } from "../lib/redis";

declare module "express-serve-static-core" {
  interface Request {
    rateLimit?: RateLimitInfo;
  }
}

interface CreateLimiterOptions {
  keyPrefix: string;
  windowMs: number;
  limit: number;
  message: string;
  keyGenerator?: ValueDeterminingMiddleware<string>;
}

type RateLimitHandler = (req: Request, res: Response, next: NextFunction, optionsUsed: RateLimitOptions) => void;

function buildHandler(message: string): RateLimitHandler {
  return (req, res, _next, optionsUsed) => {
    const retryAfterSeconds = req.rateLimit?.resetTime
      ? Math.max(0, Math.ceil((req.rateLimit.resetTime.getTime() - Date.now()) / 1000))
      : Math.ceil(optionsUsed.windowMs / 1000);

    res.status(optionsUsed.statusCode).json({
      message,
      limit: typeof optionsUsed.limit === "number" ? optionsUsed.limit : undefined,
      retryAfterSeconds
    });
  };
}

function fallbackKey(req: Request): string {
  return req.ip ?? req.socket?.remoteAddress ?? "unknown";
}

function ensureKey(value: string | null | undefined, fallback: string): string {
  if (value && value.length > 0) {
    return value;
  }

  return fallback;
}

function lowerCaseEmail(email?: unknown): string | null {
  if (typeof email !== "string") {
    return null;
  }

  const trimmed = email.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : null;
}

function createLimiter(options: CreateLimiterOptions) {
  const redis = getRedisClient();

  const wrappedKeyGenerator: ValueDeterminingMiddleware<string> = async (req, res) => {
    const fallback = fallbackKey(req);

    if (!options.keyGenerator) {
      return fallback;
    }

    const result = await options.keyGenerator(req, res);
    return ensureKey(result, fallback);
  };

  return rateLimit({
    windowMs: options.windowMs,
    limit: options.limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: buildHandler(options.message),
    keyGenerator: wrappedKeyGenerator,
    store: new RedisRateLimitStore(redis, {
      prefix: options.keyPrefix,
      windowMs: options.windowMs
    }),
    statusCode: 429
  });
}

export const loginRateLimiter = createLimiter({
  keyPrefix: "rate:login",
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many login attempts. Please try again later.",
  keyGenerator: (req) => lowerCaseEmail(req.body?.email) ?? fallbackKey(req)
});

export const forgotPasswordRateLimiter = createLimiter({
  keyPrefix: "rate:forgot",
  windowMs: 15 * 60 * 1000,
  limit: 3,
  message: "Too many password reset requests. Check your email or try again later.",
  keyGenerator: (req) => lowerCaseEmail(req.body?.email) ?? fallbackKey(req)
});

export const changePasswordRateLimiter = createLimiter({
  keyPrefix: "rate:change-password",
  windowMs: 10 * 60 * 1000,
  limit: 5,
  message: "Too many password changes in a short time. Please try again later.",
  keyGenerator: (req) => ensureKey(req.authContext?.user.id, fallbackKey(req))
});
