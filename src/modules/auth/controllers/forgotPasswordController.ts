import type { Request, Response } from "express";
import { ZodError } from "zod";
import { forgotPasswordSchema } from "../validation";
import { requestPasswordReset } from "../services/authService";

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}

export async function forgotPasswordController(req: Request, res: Response): Promise<void> {
  try {
    const payload = forgotPasswordSchema.parse(req.body);

    await requestPasswordReset(payload, {
      ip: req.ip,
      userAgent: req.get("user-agent") ?? null
    });

    res.status(200).json({ message: "If an account exists, a reset email has been sent." });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid request payload",
        errors: formatZodError(error)
      });
      return;
    }

    console.error("[forgot-password] Unexpected error", error);
    res.status(500).json({ message: "Unable to process request. Please try again." });
  }
}
