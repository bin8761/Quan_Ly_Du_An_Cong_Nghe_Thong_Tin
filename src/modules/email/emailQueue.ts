import { emailQueue, type PasswordResetEmailJobData, type WelcomeEmailJobData } from "../../queues/emailQueue";

export type WelcomeEmailJob = WelcomeEmailJobData;
export interface PasswordResetEmailJob extends Omit<PasswordResetEmailJobData, "expiresAt"> {
  expiresAt: Date;
}

export async function enqueueWelcomeEmail(job: WelcomeEmailJob): Promise<void> {
  await emailQueue.add("welcome-email", job, {
    removeOnComplete: true,
    attempts: 3
  });
}

export async function enqueuePasswordResetEmail(job: PasswordResetEmailJob): Promise<void> {
  const payload: PasswordResetEmailJobData = {
    ...job,
    expiresAt: job.expiresAt.toISOString()
  };

  await emailQueue.add("password-reset-email", payload, {
    removeOnComplete: true,
    attempts: 3
  });
}
