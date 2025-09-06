import redisClient from "../connect/redisClient.js";
import { users } from "../data/users.js";
import { addToRedisStream } from "../utils/redisStream.js";

export async function createUserFunction(payload: any) {
  const jsonString = Object.values(payload).join("");
  const result = JSON.parse(jsonString);
  // Check if a user with the same email already exists
  if (!users.some((user: any) => user.userEmail === result.userEmail)) {
    users.push({
      userId: result.userId,
      userEmail: result.userEmail,
      balance: 5000000,
    });
    console.log(users);
    const reult = await addToRedisStream(
      "exness:createUserReceive",
      "createUserReceiveGroup",
      { message: result.userId },
      redisClient
    );
    console.log(result, "maybe");
    
} else {
    await addToRedisStream(
        "exness:createUserReceive",
        "createUserReceiveGroup",
        { message: users[0]?.userId },
        redisClient
    );
    console.log(result, "maybe");
    console.log("User Already Exist");
  }
}
