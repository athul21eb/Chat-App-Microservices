import express from "express";
import { PORT } from "./config/env.js";
import cors from "cors";
import connectDb from "./config/db.js";
import ChatRouter from "./routes/chat.route.js";
import { logger } from "./lib/logger.js";

const app = express();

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
app.use("/api/v1", ChatRouter);
connectDb()
  .then(() => {
    app.listen(PORT, () => {
      logger.info("Chat service started successfully", { port: PORT });
    });
  })
  .catch((error) => {
    logger.error("Failed to connect to database", error);
    process.exit(1);
  });
