import { z } from "zod";

export const addToCartSchema = z.object({
  body: z.object({
    productId: z.string().uuid("Invalid product ID format"),
    quantity: z.number().int().min(1, "Quantity must be at least 1")
  })
});

export const updateCartItemSchema = z.object({
  params: z.object({
    itemId: z.string().uuid("Invalid cart item ID format")
  }),
  body: z.object({
    quantity: z.number().int().min(1, "Quantity must be at least 1")
  })
});

export const removeFromCartSchema = z.object({
  params: z.object({
    itemId: z.string().uuid("Invalid cart item ID format")
  })
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type RemoveFromCartInput = z.infer<typeof removeFromCartSchema>;
