import "server-only";
import { readDemoRegistry } from "@1stocks/asset-catalog/demo";
import { tokenRegistry } from "@1stocks/shared";
import { createSolanaRpc, isAddress } from "@solana/kit";

const DEVNET_GENESIS = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
export const mockDevnetRpc = createSolanaRpc(
  process.env.SOLANA_DEVNET_RPC_URL || "https://api.devnet.solana.com",
);

export const rpcOptions = (timeoutMs = 8_000) => ({
  abortSignal: AbortSignal.timeout(timeoutMs),
});

export function mockDevnetEnabled() {
  return process.env.SOLANA_MOCK_DEVNET === "true";
}

export function mockDevnetAssets() {
  const idrx = process.env.SOLANA_MOCK_IDRX_MINT ?? "";
  const operator = process.env.SOLANA_MOCK_OPERATOR_ADDRESS ?? "";
  const registry = readDemoRegistry(process.env.SOLANA_DEMO_TOKEN_REGISTRY);
  const x = registry.find(({ symbol }) => symbol === "DEMO-AAPLX-1STOCKS")?.mint;
  const on = registry.find(({ symbol }) => symbol === "DEMO-AAPLON-1STOCKS")?.mint;
  const b = registry.find(({ symbol }) => symbol === "DEMO-AAPLB-1STOCKS")?.mint;
  if (!isAddress(idrx) || !isAddress(operator) || !x || !on || !b) return undefined;
  const official = new Set(
    Object.values(tokenRegistry).map((token) => token.solanaMainnet.mint?.address),
  );
  const addresses = [idrx, operator, x, on, b];
  if (
    new Set(addresses).size !== addresses.length ||
    addresses.some((mint) => official.has(mint))
  ) {
    return undefined;
  }
  return {
    idrx,
    operator,
    stocks: {
      AAPLx: { mint: x, decimals: 8 },
      AAPLon: { mint: on, decimals: 9 },
      AAPLB: { mint: b, decimals: 18 },
    },
  };
}

export async function assertMockDevnet(options = rpcOptions()) {
  const genesis = await mockDevnetRpc.getGenesisHash().send(options);
  if (genesis !== DEVNET_GENESIS) throw new Error("Unexpected Solana cluster");
}
