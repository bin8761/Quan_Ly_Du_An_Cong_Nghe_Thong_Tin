import { Router } from "express";
import {
  getProductsController,
  getProductByIdController,
  createProductController,
  updateProductController,
  deleteProductController,
  getProductCategoriesController
} from "../controllers/productController";
import { authenticate, authorize } from "../../../middleware";

const router = Router();

// Public routes (no authentication required)
router.get("/", getProductsController);
router.get("/categories", getProductCategoriesController);
router.get("/:id", getProductByIdController);

// Protected routes (authentication required)
router.post("/", authenticate, authorize("ADMIN"), createProductController);
router.put("/:id", authenticate, authorize("ADMIN"), updateProductController);
router.delete("/:id", authenticate, authorize("ADMIN"), deleteProductController);

export default router;
