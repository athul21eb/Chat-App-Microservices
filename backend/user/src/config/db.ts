import mongoose from "mongoose";


const connectDb = async()=>{
  const url = process.env.MONGO_URI;
  if(!url){
    console.error("Mongo URL not found");
    return;
  }
  try {
    await mongoose.connect(url,{
      "dbName":"chat-app-user-microservice"
    });
    console.log(" ✅ Mongo connected");
  } catch (error) {
    console.error("Mongo connection error",error);

    process.exit(1);
  }
}

export default connectDb;