export interface Orders {
  userId:string;
  symbol:'btc'|'sol'|'eth';
  type:"buy"|"sell";
  quantity:number;
  leverage:number;
}

export const orders:Orders[] = [];