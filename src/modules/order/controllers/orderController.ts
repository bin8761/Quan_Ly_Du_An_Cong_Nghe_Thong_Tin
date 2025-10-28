import { Request, Response } from "express";
import { ZodError } from "zod";
import prisma from "../../../lib/prisma";
import {
  createOrder,
  getOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getOrderTracking,
  confirmDelivery
} from "../services/orderService";
import {
  createOrderSchema,
  getOrdersSchema,
  getOrderByIdSchema,
  updateOrderStatusSchema,
  cancelOrderSchema
} from "../validation";

function formatZodError(error: ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message
  }));
}

export async function createOrderController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    const { body } = createOrderSchema.parse(req);
    
    const order = await createOrder(prisma, userId, body.shippingAddress, body.notes);
    
    res.status(201).json({
      success: true,
      data: order,
      message: "Order created successfully"
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        success: false,
        message: "Invalid request payload",
        errors: formatZodError(error)
      });
      return;
    }

    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
      return;
    }

    console.error("[createOrder] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to create order"
    });
  }
}

export async function getOrdersController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    const { query } = getOrdersSchema.parse(req);
    
    const result = await getOrders(prisma, userId, query);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        success: false,
        message: "Invalid request parameters",
        errors: formatZodError(error)
      });
      return;
    }

    console.error("[getOrders] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders"
    });
  }
}

export async function getAllOrdersController(req: Request, res: Response): Promise<void> {
  try {
    const { query } = getOrdersSchema.parse(req);
    
    const result = await getAllOrders(prisma, query);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        success: false,
        message: "Invalid request parameters",
        errors: formatZodError(error)
      });
      return;
    }

    console.error("[getAllOrders] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders"
    });
  }
}

export async function getOrderByIdController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    const { params } = getOrderByIdSchema.parse(req);
    
    const order = await getOrderById(prisma, params.orderId, userId);
    
    if (!order) {
      res.status(404).json({
        success: false,
        message: "Order not found"
      });
      return;
    }
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        success: false,
        message: "Invalid request parameters",
        errors: formatZodError(error)
      });
      return;
    }

    console.error("[getOrderById] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch order"
    });
  }
}

export async function updateOrderStatusController(req: Request, res: Response): Promise<void> {
  try {
    const { params, body } = updateOrderStatusSchema.parse(req);
    
    const order = await updateOrderStatus(prisma, params.orderId, body.status);
    
    if (!order) {
      res.status(404).json({
        success: false,
        message: "Order not found"
      });
      return;
    }
    
    res.json({
      success: true,
      data: order,
      message: "Order status updated successfully"
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        success: false,
        message: "Invalid request payload",
        errors: formatZodError(error)
      });
      return;
    }

    console.error("[updateOrderStatus] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to update order status"
    });
  }
}

export async function cancelOrderController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    const { params, body } = cancelOrderSchema.parse(req);
    
    const order = await cancelOrder(
      prisma, 
      params.orderId, 
      userId, 
      body.reason, 
      body.notes
    );
    
    res.json({
      success: true,
      data: order,
      message: "Đơn hàng đã được hủy thành công"
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        success: false,
        message: "Invalid request payload",
        errors: formatZodError(error)
      });
      return;
    }

    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
      return;
    }

    console.error("[cancelOrder] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Có lỗi xảy ra khi hủy đơn hàng"
    });
  }
}

export async function getOrderTrackingController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    const { params } = getOrderByIdSchema.parse(req);
    
    const tracking = await getOrderTracking(prisma, params.orderId, userId);
    
    res.json({
      success: true,
      data: tracking
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        success: false,
        message: "Invalid request parameters",
        errors: formatZodError(error)
      });
      return;
    }

    if (error instanceof Error) {
      res.status(error.message === "Unauthorized" ? 403 : 404).json({
        success: false,
        message: error.message
      });
      return;
    }

    console.error("[getOrderTracking] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch order tracking"
    });
  }
}

export async function confirmDeliveryController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    const { orderId } = req.params;

    const order = await confirmDelivery(prisma, orderId, userId);

    res.json({
      success: true,
      message: "Đã xác nhận nhận hàng thành công! 🎉",
      data: order
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
      return;
    }

    console.error("[confirmDelivery] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to confirm delivery"
    });
  }
}
