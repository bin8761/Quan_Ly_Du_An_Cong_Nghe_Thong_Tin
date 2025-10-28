import type { Request, Response } from "express";
import { ZodError } from "zod";
import { changePasswordSchema } from "../validation";
import { changePassword } from "../services/authService";
import { CurrentPasswordMismatchError, AccountLockedError } from "../errors";

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}

export async function changePasswordController(req: Request, res: Response): Promise<void> {
  const authContext = req.authContext;

  if (!authContext) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  try {
    const payload = changePasswordSchema.parse(req.body);

    const result = await changePassword(authContext.user.id, payload, {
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

    if (error instanceof CurrentPasswordMismatchError) {
      res.status(401).json({ message: error.message });
      return;
    }

    if (error instanceof AccountLockedError) {
      res.status(423).json({
        message: error.message,
        lockedUntil: error.lockedUntil.toISOString()
      });
      return;
    }

    console.error("[change-password] Unexpected error", error);
    res.status(500).json({ message: "Unable to change password. Please try again." });
  }
}
