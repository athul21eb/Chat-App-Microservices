import { createClient } from "redis";
import { REDIS_URI } from "./env.js";
import { logger } from "../lib/logger.js";

const redisClient = createClient({
  url: REDIS_URI,
});

redisClient.on("error", (error) => {
  logger.error("Redis connection error", error);
  process.exit(1);
});

redisClient.on("connect", () => {
  logger.info("Redis connected successfully");
});

export default redisClient;
