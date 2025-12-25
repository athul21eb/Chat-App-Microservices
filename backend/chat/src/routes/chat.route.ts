import { Router } from "express";
import { createChatController } from "../controllers/chat.controller.js";
import { authMiddleware } from "../middlewares/isAuth.js";
import { getAllChatsController } from "../controllers/chat.controller.js";
import { upload } from "../middlewares/multer.js";
const ChatRouter = Router();

ChatRouter.post("/chat/new",authMiddleware, createChatController);
ChatRouter.get("/chat/all",authMiddleware, getAllChatsController);
ChatRouter.post("/chat/upload",authMiddleware, upload.single("image"), );

export default ChatRouter;
