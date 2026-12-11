import "server-only";
import { readDemoRegistry } from "@1stocks/asset-catalog/demo";
import { isAddress } from "@solana/kit";
import type { BuyToken } from "@1stocks/shared";

export function demoBuyConfig(token: BuyToken) {
  if (process.env.MOCK_TRADING === "true" || process.env.SOLANA_MOCK_DEVNET === "true") return null;
  const inventory = process.env.SOLANA_DEMO_INVENTORY_ADDRESS;
  const buyer = process.env.SOLANA_DEMO_BUYER_ADDRESS;
  if (!inventory || !buyer || !isAddress(inventory) || !isAddress(buyer)) return null;
  const tokens = readDemoRegistry(process.env.SOLANA_DEMO_TOKEN_REGISTRY);
  const fundingMint = tokens.find((t) => t.symbol === "DEMO-IDRX-1STOCKS")?.mint;
  const stockMint = tokens.find(
    (t) => t.symbol === (token === "AAPLx" ? "DEMO-AAPLX-1STOCKS" : "DEMO-AAPLON-1STOCKS"),
  )?.mint;
  if (!stockMint || !fundingMint || new Set([buyer, inventory, fundingMint, stockMint]).size !== 4)
    return null;
  return { inventory, buyer, fundingMint, stockMint };
}
