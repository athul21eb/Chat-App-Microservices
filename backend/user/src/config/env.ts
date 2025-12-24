import dotenv from "dotenv";
dotenv.config();

if (!process.env.PORT) {
  throw new Error("PORT not found in environment variables x emoji");
}

export const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI not found");
}
export const MONGO_URI = process.env.MONGO_URI || "";

if (!process.env.REDIS_URI) {
  throw new Error("REDIS_URI not found");
}

export const REDIS_URI = process.env.REDIS_URI || "";

if (!process.env.RABBITMQ_URL) {
  throw new Error("RABBITMQ_URL not found");
}

export const RABBITMQ_URL = process.env.RABBITMQ_URL || "";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET not found in environment variables");
}

export const JWT_SECRET = process.env.JWT_SECRET || "" as string;
