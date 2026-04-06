import { NextFunction, Request, Response } from "express";

import { AuthService } from "./authService";
import { createErrorResponse, createSuccessResponse } from "@shared/utils";
import { asyncHandler } from "@shared/middleware";

const authService = new AuthService();

export const register = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;
    const tokens = await authService.register(email, password);
    res
      .status(201)
      .json(createSuccessResponse(tokens, "User registered successfully"));
  },
);

export const login = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;
    const tokens = await authService.login(email, password);
    res
      .status(200)
      .json(createSuccessResponse(tokens, "User logged in successfully"));
  },
);

export const refreshTokens = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { refreshToken } = req.body;
    const tokens = await authService.refreshToken(refreshToken);

    res
      .status(200)
      .json(createSuccessResponse(tokens, "Token refreshed successfully"));
  },
);

export const logout = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { refresToken } = req.body;
    await authService.logout(refresToken);
    res
      .status(200)
      .json(createSuccessResponse(null, "User logged out successfully"));
  },
);

export const validateToken = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader) {
      return res
        .status(401)
        .json(createSuccessResponse(null, "Authorization header is missing"));
    }
    const token = authHeader && authHeader.split("")[1];
    if (!token) {
      return res
        .status(401)
        .json(createSuccessResponse(null, "Token is missing"));
    }

    const payload = await authService.validateToken(token);
    res.status(200).json(createSuccessResponse(payload, "Token is valid"));
  },
);

export const getProfile = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json(createSuccessResponse(null, "Unauthorized"));
    }
    const user = await authService.getUserById(userId);
    if (!user) {
      return res.status(404).json(createErrorResponse("User not found"));
    }

    return res
      .status(200)
      .json(createSuccessResponse(user, "User profile fetched"));
  },
);

export const deleteAccount = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json(createErrorResponse("Unauthorized!"));
    }
    await authService.deleteUser(userId);

    return res
      .status(200)
      .json(createSuccessResponse(null, "Account deleted successfully"));
  },
);
