import express, {type Request, type Response} from 'express';
import { addToRedisStream } from '../utils/addToRedisStream.js';
import redisClient from '../connect/redisClient.js';
import {supportedAssets} from '../constant/assets.js'
import { authMiddleware } from '../middleware/auth.js';
const assetRouter = express.Router()

assetRouter.get('/', async (req:Request, res:Response)=>{
    res.json(supportedAssets)
})

export default assetRouter;