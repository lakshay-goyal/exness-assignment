import { createClient } from "redis";

const redisClient = await createClient({
  url:"redis://localhost:6379"
})
  .on("error", (err) => console.log("Primary Client Error", err))
  .connect();

export default redisClient;