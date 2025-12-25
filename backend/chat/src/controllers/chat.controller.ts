import type { Response } from "express";
import { ChatModel } from "../models/chat.model.js";
import type { AuthenticatedRequest } from "../middlewares/isAuth.js";
import { MessagesModel } from "../models/message.model.js";
import axios from "axios";
import { USER_SERVICE } from "../config/env.js";
import TryCatch from "../lib/tryCatch.js";
import { logger } from "../lib/logger.js";

export const createChatController = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const userName = req.user?.userName;
  if (!userName) {
    res.status(401).json({ success: false, message: "Unauthorized" });
    return;
  }

  const { otherUserName } = req.body;
  if (!otherUserName) {
    res
      .status(400)
      .json({ success: false, message: "Other user name is required" });
    return;
  }

  if (userName === otherUserName) {
    res
      .status(400)
      .json({ success: false, message: "Cannot create chat with yourself" });
    return;
  }

  try {
    const chat = await ChatModel.findOne({
      users: { $all: [userName, otherUserName], $size: 2 },
    });
    if (chat) {
      res.status(200).json({
        success: true,
        message: "Chat already exists",
        chatId: chat._id,
      });
      return;
    }
    const newChat = new ChatModel({
      users: [userName, otherUserName],
    });
    await newChat.save();
    res.status(201).json({
      success: true,
      message: "Chat created successfully",
      chatId: newChat._id,
    });
  } catch (error: any) {
    logger.error("Error creating chat", error);
    res.status(500).json({
      success: false,
      message: "Failed to create chat",
      error: error.message,
    });
  }
};

export const getAllChatsController = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const userName = req.user?.userName;
  const userId = req.user?.userId;
  if (!userName || !userId) {
    res.status(401).json({ success: false, message: "Unauthorized" });
    return;
  }

  try {
    logger.debug("Fetching chats for user", { userName });
    const chats = await ChatModel.find({ users: userName }).sort({
      updatedAt: -1,
    });

    const chatWithUserData = await Promise.all(
      chats.map(async (chat) => {
        const otherUserName = chat.users.find((name) => name !== userName);

        const unseenCount = await MessagesModel.countDocuments({
          chatId: chat._id,
          sender: { $ne: userId },
          seen: false,
        });

        try {
          const { data } = await axios.get(
            `${USER_SERVICE}/api/v1/user/${otherUserName}`
          );
          if (!data?.success) {
            throw new Error("Failed to fetch user data");
          }

          return {
            user: data.user,
            chat: {
              ...chat.toObject(),
              latestMessage: chat.latestMessage || null,
              unseenCount,
            },
          };
        } catch (error) {
          logger.error("Failed to fetch user data for chat", error, {
            otherUserName,
          });
          return {
            user: { userName: otherUserName, id: "Unknown Id" },
            chat: {
              ...chat.toObject(),
              latestMessage: chat.latestMessage || null,
              unseenCount,
            },
          };
        }
      })
    );

    res.status(200).json({
      success: true,
      message: "Chats fetched successfully",
      chats: chatWithUserData,
    });
  } catch (error: any) {
    logger.error("Error fetching chats", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch chats",
      error: error.message,
    });
  }
};

export const sendMessage = TryCatch(async (req: AuthenticatedRequest, res) => {
  const senderId = req.user?.userId;
  const senderName = req.user?.userName;
  const { chatId, text } = req.body;
  const imageFile = req.file;
 
  if (!senderId || !senderName) {
    res.status(401).json({
      message: "unauthorized",
    });
    return;
  }
  if (!chatId) {
    res.status(400).json({
      message: "ChatId Required",
    });
    return;
  }

  if (!text && !imageFile) {
    res.status(400).json({
      message: "Either text or image is required",
    });
    return;
  }

  const chat = await ChatModel.findById(chatId);

  if (!chat) {
    res.status(404).json({
      message: "Chat not found",
    });
    return;
  }

  const isUserInChat = chat.users.some(
    (name) => name.toString() === senderName.toString()
  );

  if (!isUserInChat) {
    res.status(403).json({
      message: "You are not a participant of this chat",
    });
    return;
  }

  const otherUserName = chat.users.find(
    (name) => name.toString() !== senderName.toString()
  );

  if (!otherUserName) {
    res.status(500).json({
      message: "Chat data integrity error: missing other user",
    });
    return;
  }

  //socket setup
  let messageData: any = {
    chatId: chatId,
    sender: senderId,
    seen: false,
    seenAt: undefined,
  };

  if (imageFile) {
    messageData.image = {
      url: (imageFile as any).secure_url || (imageFile as any).url,
      publicId: (imageFile as any).public_id,
    };
    messageData.messageType = "image";
    messageData.text = text || "";
  } else {
    messageData.text = text;
    messageData.messageType = "text";
  }

  const message = new MessagesModel(messageData);

  const savedMessage = await message.save();

  const latestMessageText = imageFile ? "📷 Image" : text;

  await ChatModel.findByIdAndUpdate(
    chatId,
    {
      latestMessage: {
        text: latestMessageText,
        sender: senderName,
      },
      updatedAt: new Date(),
    },
    { new: true }
  );

  //emit to sockets

  res.status(201).json({
    success: true,
    message: savedMessage,
    sender: senderId,
  });
});

export const getMessagesByChat = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?.userId;
    const userName = req.user?.userName;
    const { chatId } = req.params;

    if (!userId || !userName) {
      res.status(401).json({
        message: "Unauthorized",
      });
      return;
    }

    if (!chatId) {
      res.status(400).json({
        message: "ChatId Required",
      });
      return;
    }

    const chat = await ChatModel.findById(chatId);

    if (!chat) {
      res.status(404).json({
        message: "Chat not found",
      });
      return;
    }

    const isUserInChat = chat.users.some(
      (u) => u.toString() === userName.toString()
    );

    if (!isUserInChat) {
      res.status(403).json({
        message: "You are not a participant of this chat",
      });
      return;
    }

    // Mark messages as seen - seenAt will be set automatically by middleware
    await MessagesModel.updateMany(
      {
        chatId: chatId,
        sender: { $ne: userId },
        seen: false,
      },
      {
        seen: true,
      }
    );

    const messages = await MessagesModel.find({ chatId }).sort({
      createdAt: 1,
    });

    const otherUserName = chat.users.find((name) => name !== userName);
    if (!otherUserName) {
      res.status(400).json({
        message: "No other user",
      });
      return;
    }
    try {
      const { data } = await axios.get(
        `${USER_SERVICE}/api/v1/user/${otherUserName}`
      );

      //socket work

      res.json({
        messages,
        user: data,
      });
    } catch (error) {
      logger.error("Failed to fetch user data for messages", error, {
        otherUserName,
      });
      res.json({
        messages,
        user: { userName: otherUserName, id: "Unknown Id" },
      });
    }
  }
);
