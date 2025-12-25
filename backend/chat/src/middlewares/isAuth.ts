import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";

interface RequestUser {
  userId: string;
  userName: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: RequestUser | null;
}

export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ success: false, message: "No token provided" });
      return;
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({ success: false, message: "No token provided" });
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET) as RequestUser;

    // Attach userId to request object
    req.user = {
      userId: decoded.userId,
      userName: decoded.userName,
      email: decoded.email,
    };

    next();
  } catch (error: any) {
    if (error.name === "JsonWebTokenError") {
      res.status(401).json({ success: false, message: "Invalid token" });
      return;
    }
    if (error.name === "TokenExpiredError") {
      res.status(401).json({ success: false, message: "Token expired" });
      return;
    }
    res.status(500).json({ success: false, message: "Authentication error" });
  }
};
