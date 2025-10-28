import { Queue, type QueueOptions } from "bullmq";
import type { RedisOptions } from "ioredis";
import { getRedisConfig } from "../config/redisConfig";

export const EMAIL_QUEUE_PREFIX = "bh";

export type EmailJobName = "welcome-email" | "password-reset-email" | "order-confirmation" | "order-status-update";

export interface WelcomeEmailJobData {
  userId: string;
  email: string;
  fullName: string;
  locale?: string;
}

export interface PasswordResetEmailJobData {
  userId: string;
  email: string;
  fullName: string;
  token: string;
  expiresAt: string;
}

export interface OrderConfirmationEmailJobData {
  to: string;
  orderId: string;
  customerName: string;
  orderDate: string;
  orderItems: Array<{
    productName: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  shippingAddress: string;
  customerPhone: string;
  paymentMethod: string;
  estimatedDeliveryDate: string;
  trackingUrl: string;
}

export interface OrderStatusUpdateEmailJobData {
  to: string;
  orderId: string;
  customerName: string;
  oldStatus: string;
  newStatus: string;
  estimatedDeliveryDate?: string;
  notes?: string;
  trackingUrl: string;
}

export type EmailJobData = WelcomeEmailJobData | PasswordResetEmailJobData | OrderConfirmationEmailJobData | OrderStatusUpdateEmailJobData;

function buildQueueOptions(): QueueOptions {
  const config = getRedisConfig();
  const redisUrl = new URL(config.url);

  const connection: RedisOptions = {
    host: redisUrl.hostname,
    port: Number(redisUrl.port) || 6379,
    password: redisUrl.password ? redisUrl.password.replace(/^:/, "") : undefined,
    db: redisUrl.pathname ? Number(redisUrl.pathname.slice(1)) || 0 : 0
  };

  if (redisUrl.protocol === "rediss:") {
    connection.tls = {};
  }

  return {
    prefix: EMAIL_QUEUE_PREFIX,
    defaultJobOptions: {
      removeOnComplete: 100,
      removeOnFail: false,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2000
      }
    },
    connection
  } satisfies QueueOptions;
}

export const emailQueue = new Queue<EmailJobData, void, EmailJobName>(
  "emailQueue",
  buildQueueOptions()
);
