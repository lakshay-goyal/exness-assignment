import redisReceiveClient from "./connect/redisClient.js";

import { readRedisStream } from "./utils/redisStream.js";
import { createUserFunction } from "./functions/createUser.js";
import { pricePollerFunction } from "./functions/pricePoller.js";
import { getBalanceFunction } from "./functions/getBalance.js";
import { createTradeFunction } from "./functions/createTrade.js";

await readRedisStream(
  "exness:createUser",
  "createUserGroup",
  "createUserConsumer",
  redisReceiveClient,
  createUserFunction,
); 

await readRedisStream(
  "exness:pricePoller",
  "pricePollerGroup",
  "pricePollerConsumer",
  redisReceiveClient,
  pricePollerFunction,
);

await readRedisStream(
  "exness:getBalance",
  "getBalanceGroup",
  "getBalanceConsumer",
  redisReceiveClient,
  getBalanceFunction,
); 

await readRedisStream(
  "exness:getSupportedAssets",
  "getSupportedAssetsGroup",
  "getSupportedAssetsConsumer",
  redisReceiveClient,
  getBalanceFunction,
); 

await readRedisStream(
  "exness:createTrade",
  "createTradeGroup",
  "createTradeConsumer",
  redisReceiveClient,
  createTradeFunction,
);