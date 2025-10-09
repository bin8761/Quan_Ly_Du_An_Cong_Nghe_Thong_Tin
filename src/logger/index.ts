import { createLogger, format, transports } from "winston";

const { combine, timestamp, errors, splat, printf, json, colorize } = format;

const logLevel = process.env.LOG_LEVEL ?? "info";

const consoleFormat = combine(
  colorize({ all: true }),
  timestamp(),
  printf(({ level, message, timestamp: ts, ...meta }) => {
    const metaString = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
    return `${ts} ${level}: ${message}${metaString}`;
  })
);

export const logger = createLogger({
  level: logLevel,
  format: combine(timestamp(), errors({ stack: true }), splat(), json()),
  transports: [
    new transports.Console({
      format: consoleFormat,
    }),
  ],
});

export type Logger = typeof logger;

