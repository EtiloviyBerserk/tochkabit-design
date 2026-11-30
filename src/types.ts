import type { PairInput } from "./market.ts";
import type { SbpDetails } from "./sbp.ts";

export type SavedQuote = {
  id: string;
  createdAt: string;
  direction: "sell" | "buy" | "swap";
  sent: string;
  received: string;
  inputAsset: string;
  outputAsset: string;
  network: string;
  inputNetwork?: string | null;
  outputNetwork?: string | null;
  method: string;
  serviceFee: string;
  networkFee: string;
  rate: string;
  rateSource?: string;
  rateUpdatedAt?: string;
};

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
};
export type QuoteInput = PairInput & { requestId: string };
export type ConfirmedExchangeInput = QuoteInput & { sbp?: SbpDetails; expectedReceived?: string };
