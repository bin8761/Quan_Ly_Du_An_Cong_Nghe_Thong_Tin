import { Request, Response } from "express";
import { ZodError } from "zod";
import prisma from "../../../lib/prisma";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductCategories
} from "../services/productService";
import {
  getProductsSchema,
  getProductByIdSchema,
  createProductSchema,
  updateProductSchema,
  deleteProductSchema
} from "../validation";

function formatZodError(error: ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message
  }));
}

export async function getProductsController(req: Request, res: Response): Promise<void> {
  try {
    const { query } = getProductsSchema.parse(req);
    
    const result = await getProducts(prisma, query);
    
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

    console.error("[getProducts] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
}

export async function getProductByIdController(req: Request, res: Response): Promise<void> {
  try {
    const { params } = getProductByIdSchema.parse(req);
    
    const product = await getProductById(prisma, params.id);
    
    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found"
      });
      return;
    }
    
    res.json({
      success: true,
      data: product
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

    console.error("[getProductById] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch product"
    });
  }
}

export async function createProductController(req: Request, res: Response): Promise<void> {
  try {
    const { body } = createProductSchema.parse(req);
    
    const product = await createProduct(prisma, body);
    
    res.status(201).json({
      success: true,
      data: product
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

    console.error("[createProduct] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to create product"
    });
  }
}

export async function updateProductController(req: Request, res: Response): Promise<void> {
  try {
    const { params, body } = updateProductSchema.parse(req);
    
    const product = await updateProduct(prisma, params.id, body);
    
    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found"
      });
      return;
    }
    
    res.json({
      success: true,
      data: product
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

    console.error("[updateProduct] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to update product"
    });
  }
}

export async function deleteProductController(req: Request, res: Response): Promise<void> {
  try {
    const { params } = deleteProductSchema.parse(req);
    
    const product = await deleteProduct(prisma, params.id);
    
    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found"
      });
      return;
    }
    
    res.json({
      success: true,
      message: "Product deleted successfully"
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

    console.error("[deleteProduct] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete product"
    });
  }
}

export async function getProductCategoriesController(req: Request, res: Response): Promise<void> {
  try {
    const categories = await getProductCategories();
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error("[getProductCategories] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch product categories"
    });
  }
}

export async function uploadProductImageController(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
      return;
    }

    // Generate URL path for the uploaded file
    const imageUrl = `/uploads/${req.file.filename}`;

    res.status(200).json({
      success: true,
      data: {
        filename: req.file.filename,
        imageUrl,
        size: req.file.size,
        mimetype: req.file.mimetype
      },
      message: "Image uploaded successfully"
    });
  } catch (error) {
    console.error("[uploadProductImage] Unexpected error", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload image"
    });
  }
}
