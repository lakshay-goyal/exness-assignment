export default interface CreateTrade {
	asset: string,
	type: "long" | "short",
	quantity: number,
	leverage: number,
	slippage: number,
    stopLoss: number,
} 