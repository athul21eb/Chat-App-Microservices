import amqplib from "amqplib";
import { RABBITMQ_URL } from "./env.js";
import sendMail from "../lib/nodemailer.js";

const startSendOtpConsumer = async () => {
  try {
    const connection = await amqplib.connect(RABBITMQ_URL);

    const channel = await connection.createChannel();
    const QueueName = "send-otp";
    channel.assertQueue(QueueName, { durable: true });
   
    channel.consume(QueueName, async (message) => {
      if (message) {
        const { to, subject, body } = JSON.parse(message.content.toString());

        console.log("Received message:", { to, subject, body });

        await sendMail(to, subject, body);
        channel.ack(message);
      }
    });
  } catch (error) {
    console.error("Failed to Start RabbitMq", error);
    process.exit(1);
  }
};

export default startSendOtpConsumer