import express from "express";
import { PORT } from "./config/env.js";
import startSendOtpConsumer from "./config/rabbitMq.js";

const app = express();

startSendOtpConsumer().then(() => {
  console.log(`✅ Mail Service consumer started , waiting for queue messages`);

  app.listen(PORT, () => {
  console.log(`✅ Mail Service running on port ${PORT} and listening to RabbitMq`);
});
});


