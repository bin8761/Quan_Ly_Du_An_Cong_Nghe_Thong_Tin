import { Request, Response } from "express";
import { ZodError } from "zod";
import {
  getAllUsersSchema,
  getUserByIdSchema,
  unlockUserSchema,
  updateUserRoleSchema,
  deleteUserSchema,
} from "../validation/userManagementSchema";
import {
  getAllUsers,
  getUserById,
  unlockUser,
  updateUserRole,
  deleteUser,
  getUserStats,
} from "../services/userManagementService";

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}

/**
 * GET /api/admin/users
 * Get all users with pagination and filtering
 */
export async function getAllUsersController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const query = getAllUsersSchema.parse(req.query);
    const result = await getAllUsers(query);

    res.status(200).json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid query parameters",
        errors: formatZodError(error),
      });
      return;
    }

    console.error("[getAllUsers] Unexpected error", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
}

/**
 * GET /api/admin/users/stats
 * Get user statistics
 */
export async function getUserStatsController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const stats = await getUserStats();
    res.status(200).json(stats);
  } catch (error) {
    console.error("[getUserStats] Unexpected error", error);
    res.status(500).json({ message: "Failed to fetch user statistics" });
  }
}

/**
 * GET /api/admin/users/:userId
 * Get user by ID with detailed information
 */
export async function getUserByIdController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { userId } = getUserByIdSchema.parse(req.params);
    const user = await getUserById(userId);

    res.status(200).json(user);
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid user ID",
        errors: formatZodError(error),
      });
      return;
    }

    if (error instanceof Error && error.message === "User not found") {
      res.status(404).json({ message: "User not found" });
      return;
    }

    console.error("[getUserById] Unexpected error", error);
    res.status(500).json({ message: "Failed to fetch user" });
  }
}

/**
 * POST /api/admin/users/:userId/unlock
 * Unlock a user account
 */
export async function unlockUserController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { userId } = unlockUserSchema.parse(req.params);
    const adminId = (req as any).authContext?.user?.id;

    if (!adminId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const user = await unlockUser(userId, adminId);

    res.status(200).json({
      message: "User unlocked successfully",
      user,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid user ID",
        errors: formatZodError(error),
      });
      return;
    }

    if (error instanceof Error && error.message === "User not found") {
      res.status(404).json({ message: "User not found" });
      return;
    }

    console.error("[unlockUser] Unexpected error", error);
    res.status(500).json({ message: "Failed to unlock user" });
  }
}

/**
 * PUT /api/admin/users/:userId/role
 * Update user role
 */
export async function updateUserRoleController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { userId } = req.params;
    const { newRole } = req.body;
    const adminId = (req as any).authContext?.user?.id;

    if (!adminId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const validated = updateUserRoleSchema.parse({ userId, newRole });

    const user = await updateUserRole({
      userId: validated.userId,
      newRole: validated.newRole,
      adminId,
    });

    res.status(200).json({
      message: "User role updated successfully",
      user,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid input",
        errors: formatZodError(error),
      });
      return;
    }

    if (error instanceof Error) {
      if (error.message === "User not found") {
        res.status(404).json({ message: "User not found" });
        return;
      }
      if (error.message === "Cannot change your own role") {
        res.status(400).json({ message: error.message });
        return;
      }
    }

    console.error("[updateUserRole] Unexpected error", error);
    res.status(500).json({ message: "Failed to update user role" });
  }
}

/**
 * DELETE /api/admin/users/:userId
 * Delete user account
 */
export async function deleteUserController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { userId } = deleteUserSchema.parse(req.params);
    const adminId = (req as any).authContext?.user?.id;

    if (!adminId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const result = await deleteUser({ userId, adminId });

    res.status(200).json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Invalid user ID",
        errors: formatZodError(error),
      });
      return;
    }

    if (error instanceof Error) {
      if (error.message === "User not found") {
        res.status(404).json({ message: "User not found" });
        return;
      }
      if (
        error.message === "Cannot delete your own account" ||
        error.message.includes("Cannot delete user with active orders")
      ) {
        res.status(400).json({ message: error.message });
        return;
      }
    }

    console.error("[deleteUser] Unexpected error", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
}

