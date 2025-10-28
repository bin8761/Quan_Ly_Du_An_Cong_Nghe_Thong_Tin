import type { Request, Response } from "express";
import { ZodError } from "zod";
import { refreshSchema } from "../validation";
import { refreshSession } from "../services/authService";
import { RefreshTokenInvalidError, RefreshTokenExpiredError } from "../errors";

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}

export async function refreshController(req: Request, res: Response): Promise<void> {
  try {
    const payload = refreshSchema.parse(req.body);

    const result = await refreshSession(payload, {
      ip: req.ip,
      userAgent: req.get("user-agent") ?? null
    });

    res.status(200).json({
      user: {
        ...result.user,
        createdAt: result.user.createdAt.toISOString(),
        updatedAt: result.user.updatedAt.toISOString()
      },
      tokens: {
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
        expiresAt: result.tokens.expiresAt.toISOString()
      }
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid request payload",
        errors: formatZodError(error)
      });
      return;
    }

    if (error instanceof RefreshTokenExpiredError) {
      res.status(401).json({ message: error.message });
      return;
    }

    if (error instanceof RefreshTokenInvalidError) {
      res.status(401).json({ message: error.message });
      return;
    }

    console.error("[refresh] Unexpected error", error);
    res.status(500).json({ message: "Refresh failed. Please login again." });
  }
}
