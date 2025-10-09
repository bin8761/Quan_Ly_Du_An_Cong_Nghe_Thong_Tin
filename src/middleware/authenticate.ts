import type { NextFunction, Request, Response } from "express";
import type { Role } from "@prisma/client";
import prisma from "../lib/prisma";
import {
  verifyAccessToken,
  JwtExpiredError,
  JwtVerificationError,
  type AccessTokenPayload
} from "../utils/jwt";

interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

export interface AuthContext {
  user: AuthenticatedUser;
  roles: Role[];
  token: string;
  payload: AccessTokenPayload;
}

declare module "express-serve-static-core" {
  interface Request {
    authContext?: AuthContext;
  }
}

function extractToken(header: string | undefined): string | null {
  if (!header) {
    return null;
  }

  const [scheme, token] = header.split(" ", 2);
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return null;
  }

  return token.trim();
}

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = extractToken(req.headers.authorization);

  if (!token) {
    res.status(401).json({ message: "Missing or invalid Authorization header" });
    return;
  }

  let payload: AccessTokenPayload;

  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    if (error instanceof JwtExpiredError) {
      res.status(401).json({ message: "Token expired" });
      return;
    }

    if (error instanceof JwtVerificationError) {
      res.status(401).json({ message: "Token invalid" });
      return;
    }

    res.status(401).json({ message: "Unable to verify token" });
    return;
  }

  if (!payload.sub) {
    res.status(401).json({ message: "Token payload missing subject" });
    return;
  }

  const userRecord = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      lockedUntil: true
    }
  });

  if (!userRecord) {
    res.status(401).json({ message: "User not found or removed" });
    return;
  }

  if (userRecord.lockedUntil && userRecord.lockedUntil.getTime() > Date.now()) {
    res.status(423).json({ message: "Account is locked" });
    return;
  }

  const { lockedUntil: _locked, ...safeUser } = userRecord;

  req.authContext = {
    user: safeUser,
    roles: [safeUser.role],
    token,
    payload
  };

  next();
}
