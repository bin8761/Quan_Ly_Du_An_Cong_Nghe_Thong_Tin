import { PrismaClient, Order, OrderStatus, OrderItem, Product } from "@prisma/client";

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

  // Create order
  const order = await prisma.order.create({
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
  return prisma.order.findUnique({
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
  }) as Promise<OrderWithItems>;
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
  status: OrderStatus
): Promise<OrderWithItems | null> {
  return prisma.order.update({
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
}
