import { Router } from "express";
import {
  getProductsController,
  getProductByIdController,
  createProductController,
  updateProductController,
  deleteProductController,
  getProductCategoriesController,
  uploadProductImageController
} from "../controllers/productController";
import { authenticate, authorize } from "../../../middleware";
import { upload, handleUploadError } from "../../../middleware/upload";

const router = Router();

// Public routes (no authentication required)
router.get("/", getProductsController);
router.get("/categories", getProductCategoriesController);
router.get("/:id", getProductByIdController);

// Protected routes (authentication required)
router.post("/", authenticate, authorize("ADMIN"), createProductController);
router.put("/:id", authenticate, authorize("ADMIN"), updateProductController);
router.delete("/:id", authenticate, authorize("ADMIN"), deleteProductController);

// Image upload route (authentication required, admin only)
router.post("/upload-image", authenticate, authorize("ADMIN"), upload.single('image'), handleUploadError, uploadProductImageController);

export default router;
