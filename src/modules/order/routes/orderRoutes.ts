import { Router } from "express";
import {
  createOrderController,
  getOrdersController,
  getAllOrdersController,
  getOrderByIdController,
  updateOrderStatusController,
  cancelOrderController,
  getOrderTrackingController,
  confirmDeliveryController
} from "../controllers/orderController";
import { authenticate, authorize } from "../../../middleware";

const router = Router();

// User routes (authentication required)
router.post("/", authenticate, createOrderController);
router.get("/", authenticate, getOrdersController);
router.get("/:orderId", authenticate, getOrderByIdController);
router.get("/:orderId/tracking", authenticate, getOrderTrackingController); // Get order tracking
router.post("/:orderId/cancel", authenticate, cancelOrderController); // Customer cancel order
router.post("/:orderId/confirm-delivery", authenticate, confirmDeliveryController); // Customer confirm delivery

// Admin routes (authentication + admin role required)
router.get("/admin/all", authenticate, authorize("ADMIN"), getAllOrdersController);
router.put("/admin/:orderId/status", authenticate, authorize("ADMIN"), updateOrderStatusController);

export default router;
