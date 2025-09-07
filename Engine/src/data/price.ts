export interface Prices {
  asset: string;
  price: number;
  decimal: number;
}

export const prices: Prices[] = [
  { asset: "eth", price: 4273.06, decimal: 4273.06 },
  { asset: "btc", price: 110161.2, decimal: 110161.2 },
  { asset: "sol", price: 200.11, decimal: 200.11 },
];
