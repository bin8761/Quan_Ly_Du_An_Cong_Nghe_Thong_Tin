import prisma from "../../../lib/prisma";
import { logger } from "../../../logger";

const auditLogger = logger.child({ module: "admin-audit" });

export interface GetAuditLogsOptions {
  page?: number;
  limit?: number;
  userId?: string;
  eventType?: string;
}

export interface GetAuditLogsResult {
  logs: Array<{
    id: string;
    userId: string | null;
    userEmail: string | null;
    eventType: string;
    ipAddress: string | null;
    userAgent: string | null;
    metadata: any;
    createdAt: Date;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getAuditLogs(
  options: GetAuditLogsOptions = {}
): Promise<GetAuditLogsResult> {
  const { page = 1, limit = 20, userId, eventType } = options;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};

  if (userId) {
    where.userId = userId;
  }

  if (eventType) {
    where.eventType = eventType;
  }

  // Get total count
  const total = await prisma.authAuditLog.count({ where });

  // Get logs with user information
  const logs = await prisma.authAuditLog.findMany({
    where,
    select: {
      id: true,
      userId: true,
      eventType: true,
      ipAddress: true,
      userAgent: true,
      metadata: true,
      createdAt: true,
      user: {
        select: {
          email: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
  });

  const totalPages = Math.ceil(total / limit);

  auditLogger.info("admin.auditlogs.list", {
    total,
    page,
    limit,
    filters: { userId, eventType },
  });

  return {
    logs: logs.map((log) => ({
      id: log.id,
      userId: log.userId,
      userEmail: log.user?.email || null,
      eventType: log.eventType,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      metadata: log.metadata,
      createdAt: log.createdAt,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

