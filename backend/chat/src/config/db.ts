import mongoose from "mongoose";
import { MONGO_URI } from "./env.js";


const connectDb = async()=>{
  const url = MONGO_URI;
  if(!url){
    console.error("Mongo URL not found");
    return;
  }
  try {
    await mongoose.connect(url,{
      "dbName":"chat-app-chat-microservice"
    });
    console.log(" ✅ Mongo connected ");
  } catch (error) {
    console.error("Mongo connection error",error);

    process.exit(1);
  }
}

export default connectDb;