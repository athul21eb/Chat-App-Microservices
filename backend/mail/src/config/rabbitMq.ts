import amqplib from "amqplib";
import { RABBITMQ_URL } from "./env.js";
import sendMail from "../lib/nodemailer.js";
import { logger } from "../lib/logger.js";

const startSendOtpConsumer = async (): Promise<void> => {
  try {
    const connection = await amqplib.connect(RABBITMQ_URL);

    const channel = await connection.createChannel();
    const QueueName = "send-otp";
    await channel.assertQueue(QueueName, { durable: true });

    channel.consume(QueueName, async (message) => {
      if (message) {
        try {
          const { to, subject, body } = JSON.parse(message.content.toString());

          logger.info("Received message from queue", { to, subject });

          await sendMail(to, subject, body);
          channel.ack(message);
        } catch (error) {
          logger.error("Error processing message", error);
          // Reject and requeue the message
          channel.nack(message, false, true);
        }
      }
    });
  } catch (error) {
    logger.error("Failed to start RabbitMQ consumer", error);
    process.exit(1);
  }
};

export default startSendOtpConsumer;
