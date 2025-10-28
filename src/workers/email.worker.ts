import "dotenv/config";
import { Worker, Job } from "bullmq";
import { logger } from "../logger";
import { createTransport, getMailConfig } from "../config/mailConfig";
import { getRedisConfig } from "../config/redisConfig";
import { EMAIL_QUEUE_PREFIX } from "../queues/emailQueue";
import type {
  EmailJobData,
  PasswordResetEmailJobData,
  WelcomeEmailJobData,
  OrderConfirmationEmailJobData,
  OrderStatusUpdateEmailJobData,
  EmailJobName,
} from "../queues/emailQueue";
import {
  getOrderConfirmationEmailHtml,
  getOrderConfirmationEmailSubject
} from "../templates/orderConfirmationTemplate";
import {
  getOrderStatusUpdateEmailHtml,
  getOrderStatusUpdateEmailSubject
} from "../templates/orderStatusUpdateTemplate";

const workerLogger = logger.child({ module: "email-worker" });
workerLogger.info("startup.begin");

const redisUrl = new URL(getRedisConfig().url);

const worker = new Worker<EmailJobData, void, EmailJobName>(
  "emailQueue",
  async (job: Job<EmailJobData, void, EmailJobName>) => {
    workerLogger.info("job.received", { jobId: job.id, name: job.name });

    switch (job.name) {
      case "welcome-email":
        await handleWelcomeEmail(job.data as WelcomeEmailJobData);
        break;
      case "password-reset-email":
        await handlePasswordReset(job.data as PasswordResetEmailJobData);
        break;
      case "order-confirmation":
        await handleOrderConfirmation(job.data as OrderConfirmationEmailJobData);
        break;
      case "order-status-update":
        await handleOrderStatusUpdate(job.data as OrderStatusUpdateEmailJobData);
        break;
      default:
        throw new Error(`Unsupported job name: ${job.name}`);
    }
  },
  {
    connection: {
      host: redisUrl.hostname,
      port: Number(redisUrl.port) || 6379,
      password: redisUrl.password
        ? redisUrl.password.replace(/^:/, "")
        : undefined,
      db: redisUrl.pathname ? Number(redisUrl.pathname.slice(1)) || 0 : 0,
      tls: redisUrl.protocol === "rediss:" ? {} : undefined,
    },
    prefix: EMAIL_QUEUE_PREFIX,
  },
);

worker.on("ready", () => workerLogger.info("startup.ready"));
worker.on("active", (job) => {
  // Get email/to field based on job type
  const emailAddress = 'email' in job.data ? job.data.email : 'to' in job.data ? job.data.to : 'unknown';
  
  workerLogger.info("job.started", {
    jobId: job.id,
    name: job.name,
    email: emailAddress,
  });
});
worker.on("completed", (job) =>
  workerLogger.info("job.completed", { jobId: job.id, name: job.name }),
);
worker.on("failed", (job, err) =>
  workerLogger.error("job.failed", {
    jobId: job?.id,
    name: job?.name,
    error: err?.message ?? "unknown",
  }),
);
worker.on("drained", () => workerLogger.info("queue.drained"));
worker.on("error", (err) =>
  workerLogger.error("worker.error", { error: err.message }),
);

async function handleWelcomeEmail(data: WelcomeEmailJobData) {
  const transporter = createTransport();
  const mail = getMailConfig();

  await transporter.sendMail({
    from: mail.from,
    to: data.email,
    subject: "Welcome to BeverageHub",
    text: `Hi ${data.fullName},\n\nWelcome to BeverageHub!`,
    html: `<p>Hi ${data.fullName},</p><p>Welcome to BeverageHub!</p>`,
  });
}

async function handlePasswordReset(data: PasswordResetEmailJobData) {
  const transporter = createTransport();
  const mail = getMailConfig();
  const appUrl = process.env.APP_URL || "https://example.com";

  await transporter.sendMail({
    from: mail.from,
    to: data.email,
    subject: "Password Reset",
    text: `Hi ${data.fullName},\n\nUse the link below to reset your password: ${appUrl}/reset?token=${data.token}\nThis link expires at ${data.expiresAt}.`,
    html: `<p>Hi ${data.fullName},</p><p>Click <a href="${appUrl}/reset?token=${data.token}">here</a> to reset your password.</p><p>This link expires at ${data.expiresAt}.</p>`,
  });
}

async function handleOrderConfirmation(data: OrderConfirmationEmailJobData) {
  const transporter = createTransport();
  const mail = getMailConfig();

  const htmlContent = getOrderConfirmationEmailHtml(data);
  const subject = getOrderConfirmationEmailSubject(data.orderId);

  await transporter.sendMail({
    from: mail.from || 'BeverageHub <noreply@beveragehub.vn>',
    to: data.to,
    subject: subject,
    html: htmlContent
  });

  workerLogger.info("order-confirmation.sent", {
    to: data.to,
    orderId: data.orderId
  });
}

async function handleOrderStatusUpdate(data: OrderStatusUpdateEmailJobData) {
  const transporter = createTransport();
  const mail = getMailConfig();

  const htmlContent = getOrderStatusUpdateEmailHtml(data);
  const subject = getOrderStatusUpdateEmailSubject(data.orderId, data.newStatus);

  await transporter.sendMail({
    from: mail.from || 'BeverageHub <noreply@beveragehub.vn>',
    to: data.to,
    subject: subject,
    html: htmlContent
  });

  workerLogger.info("order-status-update.sent", {
    to: data.to,
    orderId: data.orderId,
    oldStatus: data.oldStatus,
    newStatus: data.newStatus
  });
}

workerLogger.info("startup.registered");

export default worker;
