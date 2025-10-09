import prisma from "../../../lib/prisma";
import { Prisma } from "@prisma/client";
import { logger } from "../../../logger";

export interface AuditLogPayload {
  userId?: string | null;
  eventType: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Prisma.InputJsonValue;
}

const auditLogger = logger.child({ module: "auth-audit" });

export async function recordAuditLog(payload: AuditLogPayload): Promise<void> {
  try {
    await prisma.authAuditLog.create({
      data: {
        userId: payload.userId ?? null,
        eventType: payload.eventType,
        ipAddress: payload.ipAddress ?? null,
        userAgent: payload.userAgent ?? null,
        metadata: payload.metadata ?? Prisma.JsonNull,
      },
    });
  } catch (error) {
    auditLogger.error("audit.persist_failed", {
      error,
      eventType: payload.eventType,
      userId: payload.userId ?? null,
    });
  }
}
