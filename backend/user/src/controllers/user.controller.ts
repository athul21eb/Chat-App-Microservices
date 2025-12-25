import { publishToQueue } from "../config/rabbitmq.js";
import redisClient from "../config/redis.js";
import TryCatch from "../lib/tryCatch.js";
import { UserModel } from "../model/User.js";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

// ==================== LOGIN - Send OTP ====================
export const loginUser = TryCatch(async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    res.status(400).json({ message: "Email is required" });
    return;
  }

  // Rate limiting check
  const rateLimitKey = `otp:ratelimit:${email}`;
  const rateLimit = await redisClient.get(rateLimitKey);
  if (rateLimit) {
    res.status(429).json({
      message:
        "Too many requests. Please wait 1 minute before requesting new OTP",
    });
    return;
  }

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000);

  // Store OTP in Redis (expires in 5 minutes)
  await redisClient.set(`otp:${email}`, otp.toString(), {
    EX: 300,
  });

  // Set rate limit (1 minute)
  await redisClient.set(rateLimitKey, "true", {
    EX: 60,
  });

  // Publish to RabbitMQ queue for mail service
  const message = {
    to: email,
    subject: "Your OTP for Chat App Login",
    body: otp,
  };

  publishToQueue("send-otp", message);

  res.status(200).json({
    success: true,
    message: `OTP sent to your email: ${email}`,
  });
});

// ==================== VERIFY OTP & LOGIN ====================
export const verifyUser = TryCatch(async (req, res, next) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    res.status(400).json({ message: "Email and OTP are required" });
    return;
  }

  // Get OTP from Redis
  const storedOtp = await redisClient.get(`otp:${email}`);

  if (!storedOtp) {
    res.status(400).json({ message: "OTP expired or invalid" });
    return;
  }

  if (storedOtp !== otp.toString()) {
    res.status(400).json({ message: "Invalid OTP" });
    return;
  }

  // Delete OTP after successful verification
  await redisClient.del(`otp:${email}`);

  // Find or create user
  let user = await UserModel.findOne({ email });

  if (!user) {
    // Create new user if doesn't exist

    user = await UserModel.create({
      email,
      userName: email.slice(0, 6),
    });
  }

  // Generate JWT token
  const token = jwt.sign(
    {
      userId: user._id,
      email: user.email,
      userName: user.userName,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    user: {
      email: user.email,
      userName: user.userName,
    },
  });
});

// ==================== GET USER PROFILE ====================
export const getUserProfile = TryCatch(
  async (req: AuthenticatedRequest, res, next) => {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const user = await UserModel.findById(userId).select("-__v");

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        email: user.email,
        userName: user.userName,
      },
    });
  }
);

// ==================== UPDATE USER PROFILE ====================
export const updateUserProfile = TryCatch(
  async (req: AuthenticatedRequest, res, next) => {
    const userId = req.user?.userId;
    const { userName } = req.body;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!userName) {
      res.status(400).json({ message: "userName is required" });
      return;
    }

    // Check if username is already taken by another user
    const existingUser = await UserModel.findOne({
      userName,
      _id: { $ne: userId },
    });

    if (existingUser) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }

    const user = await UserModel.findByIdAndUpdate(
      userId,
      { userName },
      { new: true, runValidators: true }
    ).select("-__v");

    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        email: user.email,
        userName: user.userName,
      },
    });
  }
);

// ==================== GET ALL USERS ====================
export const getAllUsers = TryCatch(
  async (req: AuthenticatedRequest, res, next) => {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const users = await UserModel.find().select("-__v").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users: users.map((user) => ({
        email: user.email,
        userName: user.userName,
      })),
    });
  }
);

// ==================== GET USER BY USERNAME (Public for microservices) ====================
export const getUserByUserName = TryCatch(async (req, res, next) => {
  const { username } = req.params;

  if (!username) {
    res.status(400).json({ message: "Username is required" });
    return;
  }

  const user = await UserModel.findOne({ userName: username }).select("-__v");

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.status(200).json({
    success: true,
    user: {
      email: user.email,
      userName: user.userName,
    },
  });
});
