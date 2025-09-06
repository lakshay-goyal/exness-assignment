import express, { type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { nodemailerSender } from "../utils/nodemailer.js";
import { addToRedisStream } from "../utils/addToRedisStream.js";
import { v4 as uuidv4 } from "uuid";
import redisClient from "../connect/redisClient.js";
import { readRedisStream } from "../utils/readFromRedisStream.js";

const authRouter = express.Router();
const jwtSecret = process.env.JWT_SECRET!;

authRouter.post("/login", async (req: Request, res: Response) => {
  const { email } = req.body;
  const userId = uuidv4();
  if (!email) return res.send("Email is required");
  try {
    const token = jwt.sign({ userId:userId, email: email }, jwtSecret);
    if (process.env.NODE_ENV == "production") {
      await nodemailerSender(email, token);
    } else {
      console.log(`http://localhost:3000/verify?token=${token}`);
    }
    res.json({ message: "Verification link send", email, token });
  } catch (error) {
    res.status(401).send(error);
  }
});

authRouter.get("/verify", async (req: Request, res: Response) => {
  const token = req.query;
  const realToken = typeof token.token === "string" ? token.token : "";
  // const startTime = Date.now();

  try {
    const verify = jwt.verify(realToken, jwtSecret);

    if (verify) {
      res.cookie("token", realToken, {
        httpOnly: true,
        sameSite: "strict",
        maxAge: 15 * 60 * 1000, // 15 minutes
      });

      
      const userEmail = (verify as jwt.JwtPayload).email;
      const userId = (verify as jwt.JwtPayload).userId;

      await addToRedisStream(
        "exness:createUser",
        "createUserGroup",
        { userId, userEmail },
        redisClient
      );

      try {
        await readRedisStream(
          "exness:createUserReceive",
          "createUserReceiveGroup",
          "createUserConsumer",
          redisClient,
          (payload: any) => {
            const jsonString = Object.values(payload).join("");
            const result = JSON.parse(jsonString);
            console.log(result.message, userId)
            if (result.message === userId) {
              return res.json({
                status: "success",
                message: "Successfully Verified ✅",
              });
            } else {
              console.log(result.message, userId)
              return res.json({
                status: "exists",
                message: "User already existed ❌",
              });
            }
          }
        );
      } catch (e) {
        res.status(411).json({
          message: "Trade not placed",
        });
      }

      return res.send("Successfully Verified ✅");
    }

    return res.status(401).send("Invalid token ❌");
  } catch (err) {
    return res.status(401).send("Token expired or invalid ❌");
  }
});

export default authRouter;
