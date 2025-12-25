import mongoose from "mongoose";
import { MONGO_URI } from "./env.js";
import { logger } from "../lib/logger.js";

const connectDb = async (): Promise<void> => {
  if (!MONGO_URI) {
    logger.error("Mongo URL not found");
    process.exit(1);
  }
  try {
    await mongoose.connect(MONGO_URI, {
      dbName: "chat-app-user-microservice",
    });
    logger.info("Mongo connected successfully", {
      dbName: "chat-app-user-microservice",
    });
  } catch (error) {
    logger.error("Mongo connection error", error);

    process.exit(1);
  }
};

export default connectDb;
