import express from "express";
import { PORT } from "./config/env.js";
import cors from "cors";
import connectDb from "./config/db.js";
import ChatRouter from "./routes/chat.route.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use("/api/v1",ChatRouter)
connectDb().then(() => {
  app.listen(PORT, () => {
    console.log(` 🎉 Chat service running on port ${PORT}`);
  });
});
