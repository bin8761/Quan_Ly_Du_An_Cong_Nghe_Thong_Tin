import type { Request, Response } from "express";
import { ZodError } from "zod";
import { registerSchema } from "../validation";
import { register } from "../services/authService";
import { EmailAlreadyExistsError } from "../errors";

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}

export async function registerController(req: Request, res: Response): Promise<void> {
  try {
    const payload = registerSchema.parse(req.body);

    const result = await register(payload, {
      ip: req.ip,
      userAgent: req.get("user-agent") ?? null
    });

    res.status(201).json({
      user: {
        ...result.user,
        createdAt: result.user.createdAt.toISOString(),
        updatedAt: result.user.updatedAt.toISOString()
      },
      tokens: result.tokens
        ? {
            accessToken: result.tokens.accessToken,
            refreshToken: result.tokens.refreshToken,
            expiresAt: result.tokens.expiresAt.toISOString()
          }
        : undefined,
      queuedWelcomeEmail: result.queuedWelcomeEmail,
      requiresEmailVerification: result.requiresEmailVerification
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid request payload",
        errors: formatZodError(error)
      });
      return;
    }

    if (error instanceof EmailAlreadyExistsError) {
      res.status(409).json({ message: error.message });
      return;
    }

    console.error("[register] Unexpected error", error);
    res.status(500).json({ message: "Registration failed. Please try again." });
  }
}
