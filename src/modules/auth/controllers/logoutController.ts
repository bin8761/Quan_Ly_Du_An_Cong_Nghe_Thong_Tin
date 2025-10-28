import type { Request, Response } from "express";
import { ZodError } from "zod";
import { logoutSchema } from "../validation";
import { logout } from "../services/authService";
import { RefreshTokenInvalidError } from "../errors";

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}

export async function logoutController(req: Request, res: Response): Promise<void> {
  const authContext = req.authContext;

  if (!authContext) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const payload = logoutSchema.parse(req.body ?? {});

    const result = await logout(authContext.user.id, payload, {
      ip: req.ip,
      userAgent: req.get("user-agent") ?? null
    });

    res.status(200).json({
      revoked: result.revokedCount
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid request payload",
        errors: formatZodError(error)
      });
      return;
    }

    if (error instanceof RefreshTokenInvalidError) {
      res.status(400).json({ message: error.message });
      return;
    }

    console.error("[logout] Unexpected error", error);
    res.status(500).json({ message: "Logout failed. Please try again." });
  }
}
