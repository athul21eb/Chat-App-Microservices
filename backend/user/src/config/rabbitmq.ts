import amqplib from "amqplib";
import { RABBITMQ_URL } from "./env.js";
import { logger } from "../lib/logger.js";

let channel: amqplib.Channel;

const connectRabbitMQ = async (): Promise<amqplib.Channel> => {
  try {
    const connection = await amqplib.connect(RABBITMQ_URL);

    channel = await connection.createChannel();
    logger.info("Connected to RabbitMQ successfully");

    return channel;
  } catch (error) {
    logger.error("Failed to connect with RabbitMQ", error);
    throw error;
  }
};

const publishToQueue = async (
  queueName: string,
  message: { to: string; subject: string; body: number }
): Promise<void> => {
  if (!channel) {
    throw new Error("RabbitMQ channel not initialized");
  }
  await channel.assertQueue(queueName, { durable: true });
  channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
    persistent: true,
  });
  logger.info("Message published to queue", { queueName, to: message.to });
};

export { connectRabbitMQ, publishToQueue };
