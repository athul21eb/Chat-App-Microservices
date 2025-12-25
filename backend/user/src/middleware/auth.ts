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
      res.status(401).json({ message: "No token provided" });
      return;
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({ message: "No token provided" });
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Validate payload structure
    if (
      typeof decoded === "string" ||
      !decoded ||
      typeof decoded !== "object"
    ) {
      res.status(401).json({ message: "Invalid token payload" });
      return;
    }

    // Validate required fields exist and have correct types
    const { userId, userName, email } = decoded as Record<string, unknown>;

    if (
      typeof userId !== "string" ||
      typeof userName !== "string" ||
      typeof email !== "string"
    ) {
      res.status(401).json({ message: "Invalid token payload structure" });
      return;
    }

    // Additional validation: ensure fields are not empty
    if (!userId || !userName || !email) {
      res
        .status(401)
        .json({ message: "Invalid token payload: missing required fields" });
      return;
    }

    // Attach validated user data to request object
    req.user = {
      userId,
      userName,
      email,
    };

    next();
  } catch (error: any) {
    if (error.name === "JsonWebTokenError") {
      res.status(401).json({ message: "Invalid token" });
      return;
    }
    if (error.name === "TokenExpiredError") {
      res.status(401).json({ message: "Token expired" });
      return;
    }
    res.status(500).json({ message: "Authentication error" });
  }
};
