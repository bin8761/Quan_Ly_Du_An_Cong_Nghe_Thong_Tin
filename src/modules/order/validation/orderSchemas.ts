import { z } from "zod";

export const createOrderSchema = z.object({
  body: z.object({
    shippingAddress: z.string().min(1, "Shipping address is required"),
    notes: z.string().optional()
  })
});

export const updateOrderStatusSchema = z.object({
  params: z.object({
    orderId: z.string().uuid("Invalid order ID format")
  }),
  body: z.object({
    status: z.enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"])
  })
});

export const getOrderByIdSchema = z.object({
  params: z.object({
    orderId: z.string().uuid("Invalid order ID format")
  })
});

export const getOrdersSchema = z.object({
  query: z.object({
    page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 10),
    status: z.enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
    sortBy: z.enum(["createdAt", "totalAmount"]).optional().default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("desc")
  })
});

export const cancelOrderSchema = z.object({
  params: z.object({
    orderId: z.string().uuid("Invalid order ID format")
  }),
  body: z.object({
    reason: z.string().min(1, "Cancellation reason is required"),
    notes: z.string().optional()
  })
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type GetOrderByIdInput = z.infer<typeof getOrderByIdSchema>;
export type GetOrdersInput = z.infer<typeof getOrdersSchema>;
export type CancelOrderInput = z.infer<typeof cancelOrderSchema>;
