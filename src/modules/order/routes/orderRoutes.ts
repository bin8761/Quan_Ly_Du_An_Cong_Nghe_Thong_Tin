import { Router } from "express";
import {
  createOrderController,
  getOrdersController,
  getAllOrdersController,
  getOrderByIdController,
  updateOrderStatusController
} from "../controllers/orderController";
import { authenticate, authorize } from "../../../middleware";

const router = Router();

// User routes (authentication required)
router.post("/", authenticate, createOrderController);
router.get("/", authenticate, getOrdersController);
router.get("/:orderId", authenticate, getOrderByIdController);

// Admin routes (authentication + admin role required)
router.get("/admin/all", authenticate, authorize("ADMIN"), getAllOrdersController);
router.put("/admin/:orderId/status", authenticate, authorize("ADMIN"), updateOrderStatusController);

export default router;
