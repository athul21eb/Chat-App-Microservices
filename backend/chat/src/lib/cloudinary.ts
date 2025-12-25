import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import {
  CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} from "../config/env.js";

dotenv.config();

cloudinary.config({
  cloud_name: CLOUD_NAME as string,
  api_key: CLOUDINARY_API_KEY as string,
  api_secret: CLOUDINARY_API_SECRET as string,
});

export default cloudinary;
