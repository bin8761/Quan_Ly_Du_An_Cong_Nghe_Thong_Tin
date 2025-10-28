import type { Request, Response } from "express";
import { ZodError } from "zod";
import { loginSchema } from "../validation";
import { login } from "../services/authService";
import { InvalidCredentialsError, AccountLockedError } from "../errors";

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message
  }));
}

export async function loginController(req: Request, res: Response): Promise<void> {
  try {
    const payload = loginSchema.parse(req.body);

    const result = await login(payload, {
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

    if (error instanceof AccountLockedError) {
      res.status(423).json({
        message: error.message,
        lockedUntil: error.lockedUntil.toISOString()
      });
      return;
    }

    if (error instanceof InvalidCredentialsError) {
      res.status(401).json({ message: error.message });
      return;
    }

    console.error("[login] Unexpected error", error);
    res.status(500).json({ message: "Login failed. Please try again." });
  }
}
