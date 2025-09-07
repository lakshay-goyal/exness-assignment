import express, { type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { addToRedisStream } from "../utils/addToRedisStream.js";
import redisClient from "../connect/redisClient.js";
import { readRedisStream } from "../utils/readFromRedisStream.js";
import { authMiddleware } from "../middleware/auth.js";

const balanceRouter = express.Router();
const jwtSecret = process.env.JWT_SECRET!;

balanceRouter.get("/", authMiddleware, (req: Request, res: Response) => {});

balanceRouter.get("/usd", authMiddleware, async (req: Request, res: Response) => {
  const token = req.cookies.token;
  if (!token) {
    res.send("No token found");
  }

  try {
    // verify & decode token
    const decoded = jwt.verify(token, jwtSecret)
    const userId = (decoded as jwt.JwtPayload).userId;
    console.log("token",userId);
    
    await addToRedisStream(
      "exness:getBalance",
      "getBalanceGroup",
      { userId },
      redisClient
    );
    

    try {
        await readRedisStream(
          "exness:getBalanceReceive",
          "getBalanceReceiveGroup",
          "getBalanceReceiveConsumer",
          redisClient,
          (payload: any) => {
            const jsonString = Object.values(payload).join("");
            const result = JSON.parse(jsonString);
            console.log(result.message/100)
          }
        );
      } catch (e) {
        res.status(411).json({
          message: "Trade not placed",
        });
      }

  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token ❌" });
  }
});

export default balanceRouter;
