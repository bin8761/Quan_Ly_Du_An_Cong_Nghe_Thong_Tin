import { Router } from "express";
import { authenticate } from "../../../middleware/authenticate";
import { updateProfileController } from "../controllers/profileController";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Update profile
router.put("/", updateProfileController);

export default router;

