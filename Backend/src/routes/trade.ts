import express, { type Request, type Response } from "express";
import type CreateTrade from "../interface.js";
import redisClient from "../connect/redisClient.js";
// import redisSecondaryClient from "../connect/redisSecondaryClient.js";
import { addToRedisStream } from "../utils/addToRedisStream.js";
const tradeRouter = express.Router();

tradeRouter.post("/create", async (req: Request, res: Response) => {
  const result = req.body as CreateTrade;
  await addToRedisStream("exness:createTrades","createTodoGroup", result, redisClient)
});

tradeRouter.post("/close", (req: Request, res: Response) => {});

tradeRouter.get("/open", (req: Request, res: Response) => {});

tradeRouter.get("/close", (req: Request, res: Response) => {});

export default tradeRouter;
