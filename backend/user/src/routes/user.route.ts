import { Router } from "express";
import {
  loginUser,
  verifyUser,
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  getUserById,
} from "../controllers/user.controller.js";
import { authMiddleware } from "../middleware/auth.js";

export const userRouter = Router();

// Public routes (no authentication required)
userRouter.post("/login", loginUser);
userRouter.post("/verify", verifyUser);

// Protected routes (authentication required)
userRouter.get("/user/profile", authMiddleware, getUserProfile);
userRouter.get("/user/all", authMiddleware, getAllUsers);
userRouter.get("/user/:username", authMiddleware, getUserById);

userRouter.post("/user/update", authMiddleware, updateUserProfile);