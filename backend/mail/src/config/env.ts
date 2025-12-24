import dotenv from "dotenv";
dotenv.config();

if (!process.env.PORT) {
  throw new Error("PORT not found in environment variables ");
}

export const PORT = process.env.PORT;

if (!process.env.RABBITMQ_URL) {
  throw new Error("RABBITMQ_URL not found in environment variables");
}
export const RABBITMQ_URL = process.env.RABBITMQ_URL;

if(!process.env.SMTP_USER|| !process.env.SMTP_PASS){
  throw new Error("SMTP_USER or SMTP_PASS not found in environment variables");
}
export const SMTP_USER = process.env.SMTP_USER;
export const SMTP_PASS = process.env.SMTP_PASS;