import { Router } from "express";
import { authenticate } from "../../../middleware/authenticate";
import { authorize } from "../../../middleware/authorize";
import { getAuditLogsController } from "../controllers/auditLogController";

const router = Router();

// All routes require authentication and ADMIN role
router.use(authenticate);
router.use(authorize("ADMIN"));

// Get audit logs
router.get("/", getAuditLogsController);

export default router;

