import express, { type Request, type Response } from "express";
import type CreateTrade from "../interface.js";
import jwt from "jsonwebtoken";
import redisClient from "../connect/redisClient.js";
// import redisSecondaryClient from "../connect/redisSecondaryClient.js";
import { addToRedisStream } from "../utils/addToRedisStream.js";
import { readRedisStream } from "../utils/readFromRedisStream.js";

const tradeRouter = express.Router();
const jwtSecret = process.env.JWT_SECRET!;

tradeRouter.post("/create", async (req: Request, res: Response) => {
  const { symbol, type, quantity, leverage } = req.body;
  if (!symbol || !type || !quantity || !leverage) {
    return res.status(400).json({
      error: "Missing required parameters: symbol, type, quantity, leverage",
    });
  }

  // const token = req.cookies.token;
  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMDAzZDkzMC01NTMwLTQ1MjctYTZkMS1kYjUwNTMwMzE2ZjgiLCJlbWFpbCI6Imxha3NoYXlnb3lhbDExMEBnbWFpbC5jb20iLCJpYXQiOjE3NTcxNzUwOTh9.LFil7uXYynH3XKETcRc18atG4q2VfCMs2RGZNYe6wkI";
  if (!token) {
    res.send("No token found");
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    const userId = (decoded as jwt.JwtPayload).userId;
    console.log("token", userId);

    await addToRedisStream(
      "exness:createTrade",
      "createTradeGroup",
      { userId, symbol, type, quantity, leverage },
      redisClient
    );

    console.log("CreateTrades: ", { userId, symbol, type, quantity, leverage });

    try {
      await readRedisStream(
        "exness:createTradeReceive",
        "createTradeReceiveGroup",
        "createTradeConsumer",
        redisClient,
        (payload: any) => {
          const jsonString = Object.values(payload).join("");
          const result = JSON.parse(jsonString);
          console.log("Hello", result.message, userId);
          if (result.message === userId) {
            return res.json({
              status: "success",
              message: "Order Completed",
            })
          } else if (result.message === "Low balance") {
            return res.json({
              status: "Low Balance",
              message: "Order Completed",
            });
          } else {
            console.log(result.message, userId);
            return res.json({
              status: "exists",
              message: "Error while opening the order",
            });
          }
        }
      );
    } catch (e) {
      res.status(411).json({
        message: "Trade not placed",
      });
    }
  } catch (error) {
    console.error("❌ Error creating order:", error);
    res.status(500).json({
      error: "Failed to create order",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

tradeRouter.post("/close", (req: Request, res: Response) => {});

tradeRouter.get("/open", (req: Request, res: Response) => {});

tradeRouter.get("/close", (req: Request, res: Response) => {});

export default tradeRouter;
