import mongoose, { Document, Schema, Types } from "mongoose";

export interface IMessage extends Document {
  chatId: Types.ObjectId;
  sender: Types.ObjectId;
  text?: string;
  image?: {
    url: string;
    publicId: string;
  };
  messageType: "text" | "image";
  seen: boolean;
  seenAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<IMessage>(
  {
    chatId: {
      type: Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: String,
    image: {
      url: String,
      publicId: String,
    },
    messageType: {
      type: String,
      enum: ["text", "image"],
      default: "text",
    },
    seen: {
      type: Boolean,
      default: false,
    },
    seenAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save middleware: Set seenAt when seen is modified to true
schema.pre("save", function () {
  if (this.isModified("seen") && this.seen && !this.seenAt) {
    this.seenAt = new Date();
  }
});

// Pre-update middleware: Set seenAt when seen is updated to true
schema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();

  if (!update) return;

  // Handle both direct update and $set operator
  const updateObj = update as Record<string, any>;
  if (updateObj.seen === true || updateObj.$set?.seen === true) {
    if (!updateObj.$set) {
      updateObj.$set = {};
    }
    // Only set seenAt if it's not already being set
    if (!updateObj.seenAt && !updateObj.$set.seenAt) {
      updateObj.$set.seenAt = new Date();
    }
  }
});

// Pre-updateMany middleware: Set seenAt when seen is updated to true
schema.pre("updateMany", function () {
  const update = this.getUpdate();

  if (!update) return;

  // Handle both direct update and $set operator
  const updateObj = update as Record<string, any>;
  if (updateObj.seen === true || updateObj.$set?.seen === true) {
    if (!updateObj.$set) {
      updateObj.$set = {};
    }
    // Only set seenAt if it's not already being set
    if (!updateObj.seenAt && !updateObj.$set.seenAt) {
      updateObj.$set.seenAt = new Date();
    }
  }
});

export const MessagesModel = mongoose.model<IMessage>("Messages", schema);
