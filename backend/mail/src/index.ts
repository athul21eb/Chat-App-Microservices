import express from "express";
import { PORT } from "./config/env.js";
import startSendOtpConsumer from "./config/rabbitMq.js";
import { logger } from "./lib/logger.js";

const app = express();

startSendOtpConsumer()
  .then(() => {
    logger.info("Mail Service consumer started, waiting for queue messages");

    app.listen(PORT, () => {
      logger.info("Mail Service started successfully", {
        port: PORT,
        status: "listening to RabbitMQ",
      });
    });
  })
  .catch((error) => {
    logger.error("Failed to start Mail Service", error);
    process.exit(1);
  });
