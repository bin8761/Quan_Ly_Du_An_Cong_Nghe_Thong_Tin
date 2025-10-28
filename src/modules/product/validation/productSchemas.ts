import { z } from "zod";

export const ProductCategoryEnum = z.enum([
  "SOFT_DRINK",
  "ENERGY_DRINK", 
  "JUICE",
  "WATER",
  "TEA",
  "COFFEE",
  "SPORTS_DRINK",
  "OTHER"
]);

export const getProductsSchema = z.object({
  query: z.object({
    page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 10),
    category: ProductCategoryEnum.optional(),
    search: z.string().optional(),
    minPrice: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
    maxPrice: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
    sortBy: z.enum(["name", "price", "createdAt"]).optional().default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).optional().default("desc")
  })
});

export const getProductByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid product ID format")
  })
});

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(1, "Product name is required").max(191, "Product name too long"),
    description: z.string().optional(),
    price: z.number().positive("Price must be positive"),
    category: ProductCategoryEnum,
    brand: z.string().max(100, "Brand name too long").optional(),
    imageUrl: z.string().url("Invalid image URL").optional(),
    stock: z.number().int().min(0, "Stock cannot be negative").default(0)
  })
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid product ID format")
  }),
  body: z.object({
    name: z.string().min(1, "Product name is required").max(191, "Product name too long").optional(),
    description: z.string().optional(),
    price: z.number().positive("Price must be positive").optional(),
    category: ProductCategoryEnum.optional(),
    brand: z.string().max(100, "Brand name too long").optional(),
    imageUrl: z.string().url("Invalid image URL").optional(),
    stock: z.number().int().min(0, "Stock cannot be negative").optional(),
    isActive: z.boolean().optional()
  })
});

export const deleteProductSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid product ID format")
  })
});

export type GetProductsInput = z.infer<typeof getProductsSchema>;
export type GetProductByIdInput = z.infer<typeof getProductByIdSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type DeleteProductInput = z.infer<typeof deleteProductSchema>;
