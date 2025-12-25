import dotenv from "dotenv"
dotenv.config()


if(!process.env.PORT){
  throw new Error("PORT is not defined")

}
export const PORT = process.env.PORT;

if(!process.env.MONGO_URI){
  throw new Error("MONGO_URI is not defined")
}
export const MONGO_URI = process.env.MONGO_URI;

if(!process.env.JWT_SECRET){
  throw new Error("JWT_SECRET is not defined")
}
export const JWT_SECRET = process.env.JWT_SECRET;

if(!process.env.USER_SERVICE){
  throw new Error("USER_SERVICE is not defined")

}
export const USER_SERVICE = process.env.USER_SERVICE;

if(!process.env.CLOUD_NAME){
  throw new Error("CLOUD_NAME is not defined")
}
export const CLOUD_NAME = process.env.CLOUD_NAME;

if(!process.env.CLOUDINARY_API_KEY){
  throw new Error("CLOUDINARY_API_KEY is not defined")
}
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;

if(!process.env.CLOUDINARY_API_SECRET){
  throw new Error("CLOUDINARY_API_SECRET is not defined")
}
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;