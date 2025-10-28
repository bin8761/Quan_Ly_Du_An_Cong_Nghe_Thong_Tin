import type { NextFunction, Request, Response } from "express";
import type { Role } from "@prisma/client";

const FORBIDDEN_MESSAGE = "Forbidden: insufficient permissions";

function toRoleArray(roles: Role | Role[]): Role[] {
  return Array.isArray(roles) ? roles : [roles];
}

export function authorize(roles: Role | Role[]) {
  const allowedRoles = toRoleArray(roles);

  return (req: Request, res: Response, next: NextFunction): void => {
    const context = req.authContext;

    if (!context) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    if (allowedRoles.length === 0) {
      next();
      return;
    }

    if (!allowedRoles.includes(context.user.role)) {
      res.status(403).json({
        message: FORBIDDEN_MESSAGE,
        requiredRoles: allowedRoles,
        userRole: context.user.role
      });
      return;
    }

    next();
  };
}

export function authorizeAny(): (req: Request, res: Response, next: NextFunction) => void {
  return authorize([]);
}
