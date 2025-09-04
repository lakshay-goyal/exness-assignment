import WebSocket from "ws";
import { createClient } from "redis";

const client = await createClient({ url: "redis://localhost:6379" })
  .on("error", (err) => console.log("Redis Client Error", err))
  .connect();

const ws = new WebSocket("wss://ws.backpack.exchange/");

type PriceUpdate = {
  asset: string;
  price: number;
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
        const asset = parsed.data.s.toString();
        const price = Number(parsed.data.p);
        const decimal = Number(parsed.data.p);
        const idx = price_updates.findIndex((u) => u.asset === asset);
        if (idx !== -1 && price_updates[idx]) {
          price_updates[idx].price = price;
          price_updates[idx].decimal = decimal;
        } else {
          price_updates.push({ asset, price, decimal });
        }
      }
    } catch (err) {
      console.error("Failed to parse message:", err);
    }
  });
});

setInterval(async () => {
  try {
    await client.xGroupCreate('exness:prices', JSON.stringify(price_updates), '$', { MKSTREAM: true });
    console.log(`Group ${JSON.stringify(price_updates)}`);
  } catch (e) {
    if (e instanceof Error) {
      if (!e.message.includes('BUSYGROUP')) {
        console.error(`Error creating group ${price_updates}:`, e.message);
      }
    } else {
      console.error(`Unknown error creating group ${price_updates}:`, e);
    }
  }
  
}, 100);