import redisClient from "../connect/redisClient.js";
import { users } from "../data/users.js";
import { addToRedisStream } from "../utils/redisStream.js";

export async function getBalanceFunction(payload: any) {
  const jsonString = Object.values(payload).join("");
  const result = JSON.parse(jsonString);

  // ✅ If userId is already a string, don’t parse again
  const userId: string = result.userId;

  const user = users.find((item) => item.userId === userId);

  if (user) {
    console.log(users);

    console.log(`Balance for ${userId}: ${user.balance}`);

    try {
      await addToRedisStream(
        "exness:getBalanceReceive",
        "getBalanceReceiveGroup",
        { message: user.balance },
        redisClient
      );
    } catch (error) {
      await addToRedisStream(
        "exness:getBalanceReceive",
        "getBalanceReceiveGroup",
        { message: (user.balance = 0) },
        redisClient
      );
    }
    console.log(user.balance/100, "maybe");
  } else {
    console.log(users);
    console.log(`User ${userId} not found ❌`);
    return null;
  }
}
