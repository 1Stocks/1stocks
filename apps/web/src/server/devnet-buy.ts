import "server-only";
import { constants } from "node:fs";
import { open, realpath } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import {
  createSolanaRpc,
  createKeyPairFromBytes,
  getAddressFromPublicKey,
  getBase58Decoder,
  getBase64EncodedWireTransaction,
  partiallySignTransaction,
  type Address,
} from "@solana/kit";
import { demoBuyConfig } from "./devnet-buy-config";
import { tokenRegistry, type BuyToken } from "@1stocks/shared";
import { buildDemoBuy } from "@/lib/solana/devnet-buy";
import { stockQuoteService } from "./stock-quotes";

const rpc = createSolanaRpc("https://api.devnet.solana.com");
const options = () => ({ abortSignal: AbortSignal.timeout(8000) });
const error = (code: string, status: number) =>
  Response.json({ code }, { status, headers: { "Cache-Control": "no-store" } });

// Only a dedicated WSL inventory wallet may counter-sign. No request controls the path or instructions.
async function inventoryKey(expected: Address) {
  const path = join(homedir(), ".local", "share", "1stocks-devnet-inventory", "inventory.json");
  if ((await realpath(path)) !== path) throw new Error("Unexpected inventory path");
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const stat = await file.stat();
    if (!stat.isFile() || (stat.mode & 0o077) !== 0 || stat.size > 1024)
      throw new Error("Invalid inventory file");
    const key = await createKeyPairFromBytes(
      Uint8Array.from(JSON.parse(await file.readFile("utf8"))),
    );
    if ((await getAddressFromPublicKey(key.publicKey)) !== expected)
      throw new Error("Inventory mismatch");
    return key;
  } finally {
    await file.close();
  }
}

export async function prepareDemoBuy(
  buyer: Address,
  amount: string,
  token: BuyToken,
  quoteId: string,
  expectedOutput: string,
) {
  const config = demoBuyConfig(token);
  if (!config) return error("NOT_CONFIGURED", 503);
  if (buyer !== config.buyer) return error("WALLET_UNAVAILABLE", 403);
  const { inventory, stockMint, fundingMint } = config;
  const service = stockQuoteService("AAPL");
  if (!service) return error("NOT_CONFIGURED", 503);
  const set = await service.getStockQuotes(amount);
  const quote = set.quotes.find(
    (q) => q.status === "quoted" && q.token === token && q.quoteId === quoteId,
  );
  if (
    !quote ||
    quote.status !== "quoted" ||
    !set.selection.candidates.some(
      (c) => c.status === "quotable" && c.token === token && c.quoteId === quoteId,
    ) ||
    quote.output.amountAtomic !== expectedOutput ||
    Date.parse(quote.expiresAt) <= Date.now()
  )
    return error("QUOTE_CHANGED", 409);
  const pair = await inventoryKey(inventory).catch(() => null);
  if (!pair) return error("NOT_CONFIGURED", 503);
  const [genesis, latest] = await Promise.all([
    rpc.getGenesisHash().send(options()),
    rpc.getLatestBlockhash({ commitment: "confirmed" }).send(options()),
  ]);
  if (genesis !== "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG")
    return error("WRONG_CLUSTER", 503);
  const tx = await buildDemoBuy(
    {
      buyer,
      inventory,
      fundingMint,
      stockMint,
      payment: BigInt(amount),
      received: BigInt(expectedOutput),
      stockDecimals: tokenRegistry[token].solanaMainnet.mint.decimals,
    },
    latest.value,
  );
  // Simulate both transfers and account rent before releasing the inventory signature.
  const simulated = await rpc
    .simulateTransaction(getBase64EncodedWireTransaction(tx), {
      encoding: "base64",
      sigVerify: false,
      commitment: "confirmed",
    })
    .send(options());
  if (simulated.value.err) return error("PREFLIGHT_FAILED", 409);
  if (Date.parse(quote.expiresAt) <= Date.now()) return error("QUOTE_CHANGED", 409);
  const signed = await partiallySignTransaction([pair], tx);
  return Response.json(
    {
      inventory,
      fundingMint,
      stockMint,
      blockhash: latest.value.blockhash,
      lastValidBlockHeight: String(latest.value.lastValidBlockHeight),
      expiresAt: quote.expiresAt,
      inventorySignature: getBase58Decoder().decode(signed.signatures[inventory]!),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
