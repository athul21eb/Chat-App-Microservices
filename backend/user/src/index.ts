import express from "express";
import { PORT } from "./config/env.js";
import connectDb from "./config/db.js";
import redisClient from "./config/redis.js";
import { userRouter } from "./routes/user.route.js";
import { connectRabbitMQ } from "./config/rabbitmq.js";
import morgan from "morgan";
import cors from "cors";
import { logger } from "./lib/logger.js";

const app = express();
app.use(morgan("combined"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? process.env.ALLOWED_ORIGINS?.split(",")
        : "*",
    credentials: true,
  })
);

app.use("/api/v1", userRouter);

connectDb()
  .then(async () => {
    await redisClient.connect();
    await connectRabbitMQ();
    app.listen(PORT, () => {
      logger.info("User service started successfully", { port: PORT });
    });
  })
  .catch((e) => {
    logger.error("Failed to configure the application", e);
    process.exit(1);
  });
