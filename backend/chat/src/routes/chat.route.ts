import { Router } from "express";
import {
  createChatController,
  getAllChatsController,
  sendMessage,
  getMessagesByChat,
} from "../controllers/chat.controller.js";
import { authMiddleware } from "../middlewares/isAuth.js";

import { upload } from "../middlewares/multer.js";
const ChatRouter = Router();

ChatRouter.post("/chat/new", authMiddleware, createChatController);
ChatRouter.get("/chat/all", authMiddleware, getAllChatsController);
ChatRouter.post(
  "/chat/message",
  authMiddleware,
  upload.single("image"),
  sendMessage
);
ChatRouter.get("/chat/messages/:chatId", authMiddleware, getMessagesByChat);

export default ChatRouter;
