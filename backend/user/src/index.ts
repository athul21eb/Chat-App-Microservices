import express from "express";
import { PORT } from "./config/env.js";
import connectDb from "./config/db.js";
import redisClient from "./config/redis.js";
import { userRouter } from "./routes/user.route.js";
import { connectRabbitMQ } from "./config/rabbitmq.js";
import morgan from "morgan";
import cors from "cors";


const app = express();
app.use(morgan("combined"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());


app.use("/api/v1", userRouter);


connectDb()
  .then(async () => {
    await redisClient.connect();
    await connectRabbitMQ();
    app.listen(PORT, () => {
      console.log(`🎉 Server running on port ${PORT}`);
    });
  })
  .catch((e) => {
    console.error("Failed config the application", e);
    process.exit(1);
  });
