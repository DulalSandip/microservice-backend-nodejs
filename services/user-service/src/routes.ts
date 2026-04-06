import { Router } from "express";
import * as userController from "./userController";
import { authenticateToken, validateRequest } from "@shared/middleware";
import { createProfileSchema, updateProfileSchema } from "./validation";

const router = Router();

//protected routes (requires authentication)
router.get("/profile", authenticateToken, userController.getProfile);
router.post(
  "/create-profile",
  authenticateToken,
  validateRequest(createProfileSchema),
  userController.createProfile,
);
router.put(
  "/profile",
  authenticateToken,
  validateRequest(updateProfileSchema),
  userController.updateProfile,
);
router.delete("/profile", authenticateToken, userController.deleteProfile);

export default router;
