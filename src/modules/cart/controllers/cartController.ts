import { Request, Response } from "express";
import { ZodError } from "zod";
import prisma from "../../../lib/prisma";
import {
  getOrCreateCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
} from "../services/cartService";
import {
  addToCartSchema,
  updateCartItemSchema,
  removeFromCartSchema
} from "../validation";

function formatZodError(error: ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message
  }));
}

export async function getCartController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    
    const cart = await getOrCreateCart(prisma, userId);
    
    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    console.error("[getCart] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch cart"
    });
  }
}

export async function addToCartController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    const { body } = addToCartSchema.parse(req);
    
    const cart = await addToCart(prisma, userId, body.productId, body.quantity);
    
    res.json({
      success: true,
      data: cart,
      message: "Product added to cart successfully"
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

    console.error("[addToCart] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to add product to cart"
    });
  }
}

export async function updateCartItemController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    const { params, body } = updateCartItemSchema.parse(req);
    
    const cart = await updateCartItem(prisma, userId, params.itemId, body.quantity);
    
    res.json({
      success: true,
      data: cart,
      message: "Cart item updated successfully"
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

    console.error("[updateCartItem] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to update cart item"
    });
  }
}

export async function removeFromCartController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    const { params } = removeFromCartSchema.parse(req);
    
    const cart = await removeFromCart(prisma, userId, params.itemId);
    
    res.json({
      success: true,
      data: cart,
      message: "Product removed from cart successfully"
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
      res.status(400).json({
        success: false,
        message: error.message
      });
      return;
    }

    console.error("[removeFromCart] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to remove product from cart"
    });
  }
}

export async function clearCartController(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.authContext!.user.id;
    
    const cart = await clearCart(prisma, userId);
    
    res.json({
      success: true,
      data: cart,
      message: "Cart cleared successfully"
    });
  } catch (error) {
    console.error("[clearCart] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to clear cart"
    });
  }
}
