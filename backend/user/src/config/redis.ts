

import {createClient} from "redis";
import { REDIS_URI } from "./env.js";

const redisClient = createClient({
    url:REDIS_URI
})

redisClient.on("error", (error) => {
    console.error("Redis connection error", error);
    process.exit(1);
});

redisClient.on("connect", () => {
    console.log("✅ Redis connected");
});

export default redisClient;

