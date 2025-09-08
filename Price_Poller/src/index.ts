import WebSocket from "ws";
import { createClient } from "redis";
import { addToRedisStream } from "./utils/redisStream.js";
import redisClient from "./connect/redisClient.js";

const client = await createClient({ url: "redis://localhost:6379" })
  .on("error", (err) => console.log("Redis Client Error", err))
  .connect();

const ws = new WebSocket("wss://ws.backpack.exchange/");

type PriceUpdate = {
  asset: string;
  price: number;
  bidValue:number;
  askValue:number;
  decimal: number;
};

const price_updates: PriceUpdate[] = [];

ws.on("error", console.error);

const crypto_trades = ["ETH_USDC_PERP", "SOL_USDC_PERP", "BTC_USDC_PERP"];

ws.on("open", function open() {
  crypto_trades.forEach((element) => {
    ws.send(`{"method":"SUBSCRIBE","params":["trade.${element}"],"id":4}`);
  });

  ws.on("message", function message(data: string) {
    try {
      const parsed = JSON.parse(data);
      if (parsed && parsed.data && parsed.data.s && parsed.data.p) {
        const decimal = 4;
        const asset = parsed.data.s.toString();
        const price =    Math.floor((Number(parsed.data.p)) * (10**decimal));
        const bidValue = Math.floor((price - (price * 0.005)) * (10**decimal));
        const askValue = Math.floor((price + (price * 0.005)) * (10**decimal));
        const idx = price_updates.findIndex((u) => u.asset === asset);
        if (idx !== -1 && price_updates[idx]) {
          price_updates[idx].price = price;
          price_updates[idx].bidValue = bidValue;
          price_updates[idx].askValue = askValue;
          price_updates[idx].decimal = decimal;
        } else {
          price_updates.push({ asset, price,bidValue, askValue, decimal });
        }
      }
    } catch (err) {
      console.error("Failed to parse message:", err);
    }
  });
});

setInterval(async () => {
  console.log(JSON.stringify(price_updates));
  
  await addToRedisStream  (
      "exness:pricePoller",
      "pricePollerGroup",
      { message: JSON.stringify(price_updates) },
      redisClient
    );
  
}, 100);