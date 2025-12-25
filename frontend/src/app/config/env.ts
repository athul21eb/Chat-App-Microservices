if (!process.env.NEXT_PUBLIC_USER_SERVICE_URL) {
  throw new Error("NEXT_PUBLIC_USER_SERVICE_URL is not defined");
}

export const USER_SERVICE_URL = process.env.NEXT_PUBLIC_USER_SERVICE_URL;

if (!process.env.NEXT_PUBLIC_CHAT_SERVICE_URL) {
  throw new Error("NEXT_PUBLIC_CHAT_SERVICE_URL is not defined");
}

export const CHAT_SERVICE_URL = process.env.NEXT_PUBLIC_CHAT_SERVICE_URL;
