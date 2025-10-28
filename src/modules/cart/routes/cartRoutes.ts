import { Router } from "express";
import {
  getCartController,
  addToCartController,
  updateCartItemController,
  removeFromCartController,
  clearCartController
} from "../controllers/cartController";
import { authenticate } from "../../../middleware";

const router = Router();

// All cart routes require authentication
router.use(authenticate);

router.get("/", getCartController);
router.post("/add", addToCartController);
router.put("/items/:itemId", updateCartItemController);
router.delete("/items/:itemId", removeFromCartController);
router.delete("/clear", clearCartController);

export default router;
