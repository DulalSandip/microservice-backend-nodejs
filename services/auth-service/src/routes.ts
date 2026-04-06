import { Router } from "express";
import * as authController from "./authController";
import { authenticateToken, validateRequest } from "@shared/middleware";
import { loginSchema, refreshTokenSchema, registerSchema } from "./validation";

const router = Router();

//public routes
router.post(
  "/register",
  validateRequest(registerSchema),

  authController.register,
);
router.post("/login", validateRequest(loginSchema), authController.login);
router.post(
  "/logout",
  validateRequest(refreshTokenSchema),
  authController.logout,
);
router.post(
  "/refresh",
  validateRequest(refreshTokenSchema),
  authController.refreshTokens,
);

//Token validation endpoint ( for other services to validate token )
router.post("/validate", authController.validateToken);

//protected routes
router.get("/profile", authenticateToken, authController.getProfile);
router.delete("/profile", authenticateToken, authController.deleteAccount);

export default router;
