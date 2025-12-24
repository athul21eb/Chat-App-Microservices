import amqplib from "amqplib";
import { RABBITMQ_URL } from "./env.js";

let channel: amqplib.Channel;

const connectRabbitMQ = async () => {
  try {
    const connection = await amqplib.connect(RABBITMQ_URL);

    channel = await connection.createChannel();
    console.log(" ✅ Connected to RabbitMQ successfully ");

    return channel;
  } catch (error) {
    console.error("Failed to connect with RabbitMQ:", error);
    throw error;
  }
};

const publishToQueue = (queueName: string, message: {to:string,subject:string,body:number}) => {
  if (!channel) {
    throw new Error("RabbitMQ channel not initialized");
  }
  channel.assertQueue(queueName, { durable: true });
  channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
    persistent: true,
  });
};

export { connectRabbitMQ, publishToQueue };
