import { Router } from "express";
import { registerController } from "../controllers/registerController";
import { loginController } from "../controllers/loginController";
import { authenticate, loginRateLimiter, forgotPasswordRateLimiter, changePasswordRateLimiter } from "../../../middleware";
import { refreshController } from "../controllers/refreshController";
import { logoutController } from "../controllers/logoutController";
import { forgotPasswordController } from "../controllers/forgotPasswordController";
import { resetPasswordController } from "../controllers/resetPasswordController";
import { changePasswordController } from "../controllers/changePasswordController";

const router = Router();

router.post("/register", registerController);
router.post("/login", loginRateLimiter, loginController);
router.post("/forgot-password", forgotPasswordRateLimiter, forgotPasswordController);
router.post("/reset-password", resetPasswordController);
router.post("/refresh", refreshController);
router.post("/logout", authenticate, logoutController);
router.patch("/change-password", authenticate, changePasswordRateLimiter, changePasswordController);

export default router;






