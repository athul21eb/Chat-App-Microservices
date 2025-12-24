import { model, Schema, type Document } from "mongoose";

export interface IUser extends Document {
  userName: string;
  email: string;
}

const userSchema: Schema<IUser> = new Schema(
  {
    userName: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

export const UserModel = model<IUser>("User", userSchema);