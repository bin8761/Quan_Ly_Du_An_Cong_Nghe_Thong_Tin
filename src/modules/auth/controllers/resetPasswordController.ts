import type { Request, Response } from "express";
import { ZodError } from "zod";
import { resetPasswordSchema } from "../validation";
import { resetPassword } from "../services/authService";
import {
  ResetTokenInvalidError,
  ResetTokenExpiredError,
  ResetTokenConsumedError
} from "../errors";

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}

export async function resetPasswordController(req: Request, res: Response): Promise<void> {
  try {
    const payload = resetPasswordSchema.parse(req.body);

    await resetPassword(payload);

    res.status(200).json({ message: "Password reset successfully." });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid request payload",
        errors: formatZodError(error)
      });
      return;
    }

    if (error instanceof ResetTokenConsumedError) {
      res.status(400).json({ message: error.message });
      return;
    }

    if (error instanceof ResetTokenExpiredError) {
      res.status(400).json({ message: error.message });
      return;
    }

    if (error instanceof ResetTokenInvalidError) {
      res.status(400).json({ message: error.message });
      return;
    }

    console.error("[reset-password] Unexpected error", error);
    res.status(500).json({ message: "Unable to reset password. Please try again." });
  }
}
