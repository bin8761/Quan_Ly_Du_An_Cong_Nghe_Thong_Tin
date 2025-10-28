import nodemailer from "nodemailer";

export interface MailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

let cachedConfig: MailConfig | null = null;

function normaliseBoolean(
  value: string | undefined,
  fallback: boolean,
): boolean {
  if (!value) {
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

function resolveFromAddress(): string {
  const explicit = process.env.SMTP_FROM?.trim();
  if (explicit) {
    return explicit;
  }

  const name = process.env.SMTP_FROM_NAME?.trim();
  const address = process.env.SMTP_FROM_ADDRESS?.trim();

  if (address && name) {
    return `${name} <${address}>`;
  }

  if (address) {
    return address;
  }

  return "no-reply@example.com";
}

export function getMailConfig(): MailConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  const host = process.env.SMTP_HOST?.trim() || "localhost";
  const port = Number(process.env.SMTP_PORT?.trim() || 1025);
  const secure = normaliseBoolean(process.env.SMTP_SECURE, port === 465);
  const user = process.env.SMTP_USER?.trim() || "";
  const pass =
    process.env.SMTP_PASS?.trim() || process.env.SMTP_PASSWORD?.trim() || "";
  const from = resolveFromAddress();

  cachedConfig = {
    host,
    port,
    secure,
    user,
    pass,
    from,
  };

  return cachedConfig;
}

export function createTransport() {
  const config = getMailConfig();
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth:
      config.user && config.pass
        ? { user: config.user, pass: config.pass }
        : undefined,
  });
}

export function resetMailConfigCache(): void {
  cachedConfig = null;
}
