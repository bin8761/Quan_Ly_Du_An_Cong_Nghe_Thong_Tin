import { Request, Response } from "express";
import { z, ZodError } from "zod";
import { getAuditLogs } from "../services/auditLogService";

const getAuditLogsSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  userId: z.string().uuid().optional(),
  eventType: z.string().optional(),
});

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}

export async function getAuditLogsController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const query = getAuditLogsSchema.parse(req.query);
    const result = await getAuditLogs(query);

    res.status(200).json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid query parameters",
        errors: formatZodError(error),
      });
      return;
    }

    console.error("[getAuditLogs] Unexpected error", error);
    res.status(500).json({ message: "Failed to fetch audit logs" });
  }
}

