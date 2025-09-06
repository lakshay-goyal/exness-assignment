import 'dotenv/config';
import express from 'express';
import cookieParser from "cookie-parser";

const app = express();
const PORT = process.env.PORT!;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

import authRouter from './routes/auth.js'
import tradeRouter from './routes/trade.js';
import balanceRouter from './routes/balance.js';
import assetRouter from './routes/assets.js';
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/trade', tradeRouter)
app.use('/api/v1/balance', balanceRouter)
app.use('/api/v1/supportedAssets', assetRouter)

app.listen(PORT, ()=>{
  console.log(`Server started at: ${PORT}`);
})