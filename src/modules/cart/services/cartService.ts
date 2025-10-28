import { PrismaClient, Cart, CartItem, Product } from "@prisma/client";

export interface CartWithItems extends Cart {
  items: (CartItem & {
    product: Product;
  })[];
}

export async function getOrCreateCart(
  prisma: PrismaClient,
  userId: string
): Promise<CartWithItems> {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: true
        }
      }
    }
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    });
  }

  return cart;
}

export async function addToCart(
  prisma: PrismaClient,
  userId: string,
  productId: string,
  quantity: number
): Promise<CartWithItems> {
  // Check if product exists and is active
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      isActive: true
    }
  });

  if (!product) {
    throw new Error("Product not found or not available");
  }

  if (product.stock < quantity) {
    throw new Error("Insufficient stock");
  }

  // Get or create cart
  const cart = await getOrCreateCart(prisma, userId);

  // Check if item already exists in cart
  const existingItem = await prisma.cartItem.findUnique({
    where: {
      cartId_productId: {
        cartId: cart.id,
        productId: productId
      }
    }
  });

  if (existingItem) {
    // Update quantity
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity }
    });
  } else {
    // Add new item
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: productId,
        quantity: quantity
      }
    });
  }

  // Return updated cart
  return getOrCreateCart(prisma, userId);
}

export async function updateCartItem(
  prisma: PrismaClient,
  userId: string,
  itemId: string,
  quantity: number
): Promise<CartWithItems> {
  // Verify cart item belongs to user
  const cartItem = await prisma.cartItem.findFirst({
    where: {
      id: itemId,
      cart: { userId }
    },
    include: { product: true }
  });

  if (!cartItem) {
    throw new Error("Cart item not found");
  }

  if (cartItem.product.stock < quantity) {
    throw new Error("Insufficient stock");
  }

  // Update quantity
  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity }
  });

  // Return updated cart
  return getOrCreateCart(prisma, userId);
}

export async function removeFromCart(
  prisma: PrismaClient,
  userId: string,
  itemId: string
): Promise<CartWithItems> {
  // Verify cart item belongs to user
  const cartItem = await prisma.cartItem.findFirst({
    where: {
      id: itemId,
      cart: { userId }
    }
  });

  if (!cartItem) {
    throw new Error("Cart item not found");
  }

  // Remove item
  await prisma.cartItem.delete({
    where: { id: itemId }
  });

  // Return updated cart
  return getOrCreateCart(prisma, userId);
}

export async function clearCart(
  prisma: PrismaClient,
  userId: string
): Promise<CartWithItems> {
  const cart = await prisma.cart.findUnique({
    where: { userId }
  });

  if (cart) {
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id }
    });
  }

  // Return updated cart
  return getOrCreateCart(prisma, userId);
}
