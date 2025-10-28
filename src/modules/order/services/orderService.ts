import { PrismaClient, Order, OrderStatus, OrderItem, Product } from "@prisma/client";
import { emailQueue } from "../../../queues/emailQueue";
import type { OrderConfirmationEmailJobData, OrderStatusUpdateEmailJobData } from "../../../queues/emailQueue";

export interface OrderWithItems extends Order {
  items: (OrderItem & {
    product: Product;
  })[];
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
  };
}

export interface OrderFilters {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  sortBy?: "createdAt" | "totalAmount";
  sortOrder?: "asc" | "desc";
}

export interface OrderListResult {
  orders: OrderWithItems[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function createOrder(
  prisma: PrismaClient,
  userId: string,
  shippingAddress: string,
  notes?: string
): Promise<OrderWithItems> {
  // Get user's cart
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: true
        }
      }
    }
  });

  if (!cart || cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  // Calculate total amount
  let totalAmount = 0;
  for (const item of cart.items) {
    totalAmount += Number(item.product.price) * item.quantity;
  }

  // Create order and initial status history in transaction
  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
    data: {
      userId,
      totalAmount,
      shippingAddress,
      notes
    },
    include: {
      items: {
        include: {
          product: true
        }
      },
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true
        }
      }
    }
    });

    // Create initial status history (PENDING)
    await tx.orderStatusHistory.create({
      data: {
        orderId: newOrder.id,
        status: OrderStatus.PENDING,
        notes: "Đơn hàng đã được tạo",
        createdBy: userId
      }
    });

    return newOrder;
  });

  // Create order items
  for (const cartItem of cart.items) {
    await prisma.orderItem.create({
      data: {
        orderId: order.id,
        productId: cartItem.productId,
        quantity: cartItem.quantity,
        price: cartItem.product.price
      }
    });

    // Update product stock
    await prisma.product.update({
      where: { id: cartItem.productId },
      data: {
        stock: {
          decrement: cartItem.quantity
        }
      }
    });
  }

  // Clear cart
  await prisma.cartItem.deleteMany({
    where: { cartId: cart.id }
  });

  // Return order with items
  const finalOrder = await prisma.order.findUnique({
    where: { id: order.id },
    include: {
      items: {
        include: {
          product: true
        }
      },
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true
        }
      }
    }
  }) as OrderWithItems;

  // Send order confirmation email
  const estimatedDeliveryDate = new Date(finalOrder.createdAt);
  estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 3); // 3 days from order date

  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  
  const emailData: OrderConfirmationEmailJobData = {
    to: finalOrder.user.email,
    orderId: finalOrder.id,
    customerName: finalOrder.user.fullName || finalOrder.user.email,
    orderDate: finalOrder.createdAt.toISOString(),
    orderItems: finalOrder.items.map(item => ({
      productName: item.product.name,
      quantity: item.quantity,
      price: Number(item.price),
      subtotal: Number(item.price) * item.quantity
    })),
    subtotal: Number(finalOrder.totalAmount),
    shippingFee: 0,
    discount: 0, // Will be dynamic when voucher system is implemented
    total: Number(finalOrder.totalAmount),
    shippingAddress: finalOrder.shippingAddress,
    customerPhone: finalOrder.user.phone || "Chưa cập nhật",
    paymentMethod: "",
    estimatedDeliveryDate: estimatedDeliveryDate.toISOString(),
    trackingUrl: `${frontendUrl}/order/${finalOrder.id}`
  };

  // Enqueue email job (fire and forget - don't await)
  emailQueue.add("order-confirmation", emailData).catch(error => {
    console.error("Failed to enqueue order confirmation email:", error);
    // Don't throw error here - order is already created successfully
  });

  return finalOrder;
}

export async function getOrders(
  prisma: PrismaClient,
  userId: string,
  filters: OrderFilters = {}
): Promise<OrderListResult> {
  const {
    page = 1,
    limit = 10,
    status,
    sortBy = "createdAt",
    sortOrder = "desc"
  } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = { userId };
  if (status) {
    where.status = status;
  }

  // Build orderBy clause
  const orderBy: any = {};
  orderBy[sortBy] = sortOrder;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        items: {
          include: {
            product: true
          }
        },
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true
          }
        }
      }
    }),
    prisma.order.count({ where })
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    orders,
    total,
    page,
    limit,
    totalPages
  };
}

export async function getAllOrders(
  prisma: PrismaClient,
  filters: OrderFilters = {}
): Promise<OrderListResult> {
  const {
    page = 1,
    limit = 10,
    status,
    sortBy = "createdAt",
    sortOrder = "desc"
  } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};
  if (status) {
    where.status = status;
  }

  // Build orderBy clause
  const orderBy: any = {};
  orderBy[sortBy] = sortOrder;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        items: {
          include: {
            product: true
          }
        },
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true
          }
        }
      }
    }),
    prisma.order.count({ where })
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    orders,
    total,
    page,
    limit,
    totalPages
  };
}

export async function getOrderById(
  prisma: PrismaClient,
  orderId: string,
  userId?: string
): Promise<OrderWithItems | null> {
  const where: any = { id: orderId };
  if (userId) {
    where.userId = userId;
  }

  return prisma.order.findFirst({
    where,
    include: {
      items: {
        include: {
          product: true
        }
      },
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true
        }
      }
    }
  });
}

export async function updateOrderStatus(
  prisma: PrismaClient,
  orderId: string,
  status: OrderStatus,
  adminId?: string
): Promise<OrderWithItems | null> {
  // Kiểm tra đơn hàng có tồn tại không
  const existingOrder = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true
        }
      }
    }
  });

  if (!existingOrder) {
    throw new Error("Order not found");
  }

  // Lưu old status để gửi email
  const oldStatus = existingOrder.status;

  // Không cho phép admin chuyển status sang CANCELLED
  // Chỉ customer có thể hủy đơn qua API cancelOrder
  if (status === OrderStatus.CANCELLED) {
    throw new Error(
      "Admin không thể hủy đơn hàng trực tiếp. " +
      "Khách hàng sẽ tự hủy đơn hoặc liên hệ để được hỗ trợ."
    );
  }

  // Không cho phép admin chuyển status sang DELIVERED
  // Admin chỉ chuyển đến SHIPPED (đang giao hàng)
  // Chỉ customer mới chuyển SHIPPED → DELIVERED (xác nhận đã nhận)
  if (status === OrderStatus.DELIVERED) {
    throw new Error(
      "Admin không thể chuyển sang trạng thái 'Đã giao hàng'. " +
      "Khách hàng sẽ tự xác nhận khi nhận được hàng."
    );
  }

  // Không cho phép admin chuyển status sang COMPLETED
  // COMPLETED không được sử dụng trong flow hiện tại
  if (status === OrderStatus.COMPLETED) {
    throw new Error(
      "Admin không thể chuyển sang trạng thái 'Giao hàng thành công'. " +
      "Khách hàng sẽ tự xác nhận khi nhận được hàng."
    );
  }

  // Không cho phép thay đổi status nếu đơn hàng đã bị hủy
  if (existingOrder.status === OrderStatus.CANCELLED) {
    throw new Error(
      "Không thể thay đổi trạng thái đơn hàng đã bị hủy. " +
      "Đơn hàng đã hủy là trạng thái cuối cùng và không thể thay đổi."
    );
  }

  // Không cho phép chuyển từ COMPLETED về status khác
  // (Customer đã xác nhận nhận hàng - trạng thái cuối cùng)
  if (existingOrder.status === OrderStatus.COMPLETED) {
    throw new Error(
      "Không thể thay đổi trạng thái đơn hàng đã hoàn thành. " +
      "Đơn hàng đã được khách hàng xác nhận nhận hàng."
    );
  }

  // Admin có thể sửa DELIVERED về status khác nếu cần (trường hợp giao nhầm, sai sót...)
  // Nhưng chỉ customer mới chuyển DELIVERED → COMPLETED qua API confirmDelivery

  // Update status and create history in transaction
  const updatedOrder = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
    where: { id: orderId },
    data: { status },
    include: {
      items: {
        include: {
          product: true
        }
      },
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true
        }
      }
    }
  });

    // Create status history
    const statusMessages: Record<OrderStatus, string> = {
      PENDING: "Đơn hàng đang chờ xác nhận",
      CONFIRMED: "Đơn hàng đã được xác nhận",
      PROCESSING: "Đơn hàng đang được xử lý",
      SHIPPED: "Đơn hàng đang được vận chuyển",
      DELIVERED: "Đơn hàng đã được giao đến địa chỉ (chờ khách hàng xác nhận)",
      COMPLETED: "Giao hàng thành công - Khách hàng đã xác nhận nhận hàng",
      CANCELLED: "Đơn hàng đã bị hủy"
    };

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status,
        notes: statusMessages[status],
        createdBy: adminId
      }
    });

    return updated;
  });

  // Send status update email (chỉ khi status thay đổi)
  if (oldStatus !== status) {
    const estimatedDeliveryDate = new Date(updatedOrder.createdAt);
    estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 3);
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    const emailData: OrderStatusUpdateEmailJobData = {
      to: updatedOrder.user.email,
      orderId: updatedOrder.id,
      customerName: updatedOrder.user.fullName || updatedOrder.user.email,
      oldStatus: oldStatus,
      newStatus: status,
      estimatedDeliveryDate: estimatedDeliveryDate.toISOString(),
      trackingUrl: `${frontendUrl}/order/${updatedOrder.id}`
    };

    // Enqueue email job (fire and forget)
    emailQueue.add("order-status-update", emailData).catch(error => {
      console.error("Failed to enqueue order status update email:", error);
    });
  }

  return updatedOrder;
}

export async function cancelOrder(
  prisma: PrismaClient,
  orderId: string,
  userId: string,
  reason: string,
  notes?: string
): Promise<OrderWithItems> {
  // 1. Kiểm tra order có tồn tại và thuộc về user không
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      userId: userId
    },
    include: {
      items: {
        include: {
          product: true
        }
      },
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true
        }
      }
    }
  });

  if (!order) {
    throw new Error("Order not found or you don't have permission to cancel this order");
  }

  // 2. Kiểm tra status có được phép hủy không
  // Cho phép hủy khi: PENDING, CONFIRMED, PROCESSING
  const cancellableStatuses: OrderStatus[] = [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING];
  
  if (!cancellableStatuses.includes(order.status)) {
    const statusMessages: Record<string, string> = {
      SHIPPED: "Đơn hàng đang được vận chuyển, không thể tự hủy.",
      DELIVERED: "Đơn hàng đã giao thành công, không thể hủy.",
      COMPLETED: "Đơn hàng đã hoàn thành, không thể hủy.",
      CANCELLED: "Đơn hàng đã bị hủy trước đó."
    };
    
    const message = statusMessages[order.status] || "Không thể hủy đơn hàng ở trạng thái này.";
    
    throw new Error(
      message + " Vui lòng liên hệ hotline: 1900 1234 để được hỗ trợ."
    );
  }

  // 3. Thực hiện hủy đơn trong transaction
  return await prisma.$transaction(async (tx) => {
    // 3.1. Update status thành CANCELLED
    const cancelledOrder = await tx.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.CANCELLED,
        notes: notes 
          ? `[HỦY BỞI KHÁCH HÀNG] ${reason}: ${notes}` 
          : `[HỦY BỞI KHÁCH HÀNG] ${reason}`
      },
      include: {
        items: {
          include: {
            product: true
          }
        },
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true
          }
        }
      }
    });

    // 3.2. Create status history for cancellation
    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: OrderStatus.CANCELLED,
        notes: notes 
          ? `Khách hàng hủy đơn - ${reason}: ${notes}` 
          : `Khách hàng hủy đơn - ${reason}`,
        createdBy: userId
      }
    });

    // 3.3. Hoàn lại stock cho từng sản phẩm
    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: {
            increment: item.quantity
          }
        }
      });
    }

    return cancelledOrder;
  });
}

export async function confirmDelivery(
  prisma: PrismaClient,
  orderId: string,
  userId: string
): Promise<OrderWithItems> {
  // 1. Kiểm tra order có tồn tại và thuộc về user không
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
      userId: userId
    },
    include: {
      items: {
        include: {
          product: true
        }
      },
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true
        }
      }
    }
  });

  if (!order) {
    throw new Error("Order not found or you don't have permission to confirm this order");
  }

  // 2. Kiểm tra status phải là SHIPPED mới được xác nhận đã nhận
  // (Admin đã chuyển sang SHIPPED = đang giao, customer xác nhận = DELIVERED)
  if (order.status !== OrderStatus.SHIPPED) {
    const statusMessages: Record<string, string> = {
      PENDING: "Đơn hàng chưa được giao, không thể xác nhận đã nhận.",
      CONFIRMED: "Đơn hàng chưa được giao, không thể xác nhận đã nhận.",
      PROCESSING: "Đơn hàng chưa được giao, không thể xác nhận đã nhận.",
      DELIVERED: "Đơn hàng đã được xác nhận nhận hàng trước đó.",
      COMPLETED: "Đơn hàng đã được xác nhận nhận hàng trước đó.",
      CANCELLED: "Đơn hàng đã bị hủy."
    };
    
    const message = statusMessages[order.status] || "Không thể xác nhận đã nhận hàng ở trạng thái này.";
    throw new Error(message);
  }

  // Lưu old status để gửi email
  const oldStatus = order.status;

  // 3. Cập nhật status thành DELIVERED và tạo history
  const deliveredOrder = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.DELIVERED },
      include: {
        items: {
          include: {
            product: true
          }
        },
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true
          }
        }
      }
    });

    // Tạo status history
    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: OrderStatus.DELIVERED,
        notes: "Khách hàng xác nhận đã nhận hàng",
        createdBy: userId
      }
    });

    return updated;
  });

  // 4. Gửi email thông báo đã giao thành công
  const estimatedDeliveryDate = new Date(deliveredOrder.createdAt);
  estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 3);
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

  const emailData: OrderStatusUpdateEmailJobData = {
    to: deliveredOrder.user.email,
    orderId: deliveredOrder.id,
    customerName: deliveredOrder.user.fullName || deliveredOrder.user.email,
    oldStatus: oldStatus,
    newStatus: OrderStatus.DELIVERED,
    estimatedDeliveryDate: estimatedDeliveryDate.toISOString(),
    trackingUrl: `${frontendUrl}/order/${deliveredOrder.id}`
  };

  // Enqueue email job
  emailQueue.add("order-status-update", emailData).catch(error => {
    console.error("Failed to enqueue order status update email:", error);
  });

  return deliveredOrder;
}

export async function getOrderTracking(
  prisma: PrismaClient,
  orderId: string,
  userId?: string
): Promise<any> {
  // Get order with status history
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: true
        }
      },
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true
        }
      },
      statusHistory: {
        orderBy: {
          createdAt: 'asc'
        }
      }
    }
  });

  if (!order) {
    throw new Error("Order not found");
  }

  // If userId provided, check authorization
  if (userId && order.userId !== userId) {
    throw new Error("Unauthorized");
  }

  // Build timeline with all possible statuses
  const allStatuses: OrderStatus[] = [
    OrderStatus.PENDING,
    OrderStatus.CONFIRMED,
    OrderStatus.PROCESSING,
    OrderStatus.SHIPPED,
    OrderStatus.DELIVERED,
    OrderStatus.COMPLETED
  ];

  const timeline = allStatuses.map((status, index) => {
    const historyEntry = order.statusHistory.find(h => h.status === status);
    const isCompleted = historyEntry !== undefined;
    const isCurrent = order.status === status && !historyEntry;

    return {
      status,
      timestamp: historyEntry?.createdAt || null,
      notes: historyEntry?.notes || null,
      isCompleted,
      isCurrent,
      order: index + 1
    };
  });

  // If order is cancelled, add it to timeline
  if (order.status === OrderStatus.CANCELLED) {
    const cancelHistory = order.statusHistory.find(h => h.status === OrderStatus.CANCELLED);
    timeline.push({
      status: OrderStatus.CANCELLED,
      timestamp: cancelHistory?.createdAt || null,
      notes: cancelHistory?.notes || "Đơn hàng đã bị hủy",
      isCompleted: true,
      isCurrent: false,
      order: timeline.length + 1
    });
  }

  // Calculate estimated delivery time (3 days from creation)
  const estimatedDeliveryDate = new Date(order.createdAt);
  estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 3);

  return {
    order: {
      id: order.id,
      status: order.status,
      totalAmount: order.totalAmount,
      shippingAddress: order.shippingAddress,
      notes: order.notes,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    },
    timeline,
    estimatedDeliveryDate,
    user: order.user,
    items: order.items
  };
}