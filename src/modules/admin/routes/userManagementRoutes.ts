import { Router } from "express";
import { authenticate, authorize } from "../../../middleware";
import {
  getAllUsersController,
  getUserStatsController,
  getUserByIdController,
  unlockUserController,
  updateUserRoleController,
  deleteUserController,
} from "../controllers/userManagementController";

const router = Router();

// All routes require authentication and ADMIN role
router.use(authenticate, authorize("ADMIN"));

// Get user statistics
router.get("/stats", getUserStatsController);

// Get all users (with pagination and filtering)
router.get("/", getAllUsersController);

// Get user by ID
router.get("/:userId", getUserByIdController);

// Unlock user account
router.post("/:userId/unlock", unlockUserController);

// Update user role
router.put("/:userId/role", updateUserRoleController);

// Delete user
router.delete("/:userId", deleteUserController);

export default router;

