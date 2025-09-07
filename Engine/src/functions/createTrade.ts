import redisClient from "../connect/redisClient.js";
import type { Orders } from "../data/orders.js";
import { users } from "../data/users.js";
import { prices } from "../data/price.js";
import { orders } from "../data/orders.js"; // ✅ in-memory orders store
import { addToRedisStream } from "../utils/redisStream.js";

export async function createTradeFunction(payload: any) {
  const jsonString = Object.values(payload).join("");
  const result = JSON.parse(jsonString);

  const order: Orders = result;
  const { userId, symbol, type, quantity, leverage } = order;

  // ✅ Find user
  const user = users.find((item) => item.userId === userId);
  if (!user) {
    console.log(`❌ User ${userId} not found`);
    return null;
  }

  // ✅ Find price
  const priceData = prices.find((p) =>
    p.asset.toLowerCase().startsWith(symbol.toLowerCase())
  );

  if (!priceData) {
    throw new Error(`No price data available for symbol: ${symbol}`);
  }

  // ✅ Opening price logic
  const openPrice = priceData.price;
  //   const openprice = type === "buy" ? priceData.ask : priceData.bid;

  const margin = (quantity * openPrice) / leverage;
  //   const margin = type === "buy" ? (qty * priceData.ask) / leverage : (qty * priceData.bid) / leverage;

  const openTime = new Date();

  // ✅ Check user balance
  if (user.balance < margin) {
    console.log(
      `❌ Low balance for ${user.userId}. Required: ${margin}, Available: ${user.balance}`
    );

    // Optionally notify back via Redis
    await addToRedisStream(
      "exness:createTradeFailed",
      "createTradeFailedGroup",
      { message: `Low balance: required ${margin}, available ${user.balance}` },
      redisClient
    );

    // return {
    //   status: "failed",
    //   reason: "Low balance",
    //   required: margin,
    //   available: user.balance,
    // };
    return
  }

  // ✅ Deduct margin from balance
  user.balance -= margin;
  console.log(
    `✅ Balance updated. New balance for ${user.userId}: ${user.balance}`
  );

  // ✅ Construct enriched order
  const enrichedOrder = {
    ...order,
    openPrice,
    margin,
    openTime,
    status: "open",
    isActive: true,
  };

  // ✅ Save to in-memory store
  orders.push(enrichedOrder);

  // ✅ Notify success via Redis
  await addToRedisStream(
    "exness:createTradeReceive",
    "createTradeReceiveGroup",
    { message: result.userId },
    redisClient
  );

  console.log("📋 Order saved:", enrichedOrder);

//   return enrichedOrder;
}