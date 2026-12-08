import type { Address, Blockhash } from "@solana/kit";

export type DemoBuyQuote = {
  inventory: Address;
  fundingMint: Address;
  stockMint: Address;
  blockhash: Blockhash;
  lastValidBlockHeight: string;
  inventorySignature: string;
  expiresAt: string;
};
export type DemoBuyConfig = {
  buyer: Address;
  inventory: Address;
  fundingMint: Address;
  stockMint: Address;
};
