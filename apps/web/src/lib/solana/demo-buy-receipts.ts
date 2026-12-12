import { createSolanaRpc, isSignature, type Signature } from "@solana/kit";
import { z } from "zod";

const rpc = createSolanaRpc("https://api.devnet.solana.com");
const shape = z.object({
  quoteId: z.string().min(1).max(2_000),
  signature: z.string().refine(isSignature),
  lastHeight: z.string().regex(/^\d+$/),
  amount: z.string().regex(/^\d{1,12}$/),
  output: z.string().regex(/^\d{1,20}$/),
  token: z.enum(["AAPLx", "AAPLon", "AAPLB"]),
  timestamp: z.number().int(),
  status: z.enum(["pending", "confirmed", "failed"]),
  source: z.literal("mock-devnet").optional(),
  side: z.enum(["buy", "sell"]).optional(),
});
export type DemoBuyReceipt = z.infer<typeof shape>;
const prefix = (buyer: string) => `1stocks:devnet-buy:v1:${buyer}:`;

export function buyReceipts(buyer: string) {
  const records: DemoBuyReceipt[] = [];
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix(buyer))) continue;
      try {
        const record = shape.safeParse(JSON.parse(localStorage.getItem(key) ?? "null"));
        if (record.success && key === prefix(buyer) + record.data.signature)
          records.push(record.data);
      } catch {
        // A damaged display record must not hide other receipts.
      }
    }
  } catch {
    // Some browsers disable storage.
  }
  return records.sort((a, b) => b.timestamp - a.timestamp);
}

export function saveBuyReceipt(buyer: string, receipt: DemoBuyReceipt) {
  try {
    localStorage.setItem(prefix(buyer) + receipt.signature, JSON.stringify(receipt));
  } catch {
    // Settlement still succeeds when the browser can't persist its display record.
  }
}

export async function reconcileBuy(buyer: string, receipt: DemoBuyReceipt) {
  if (receipt.status !== "pending") return receipt;
  const options = () => ({ abortSignal: AbortSignal.timeout(7000) });
  const check = async () =>
    (
      await rpc
        .getSignatureStatuses([receipt.signature as Signature], { searchTransactionHistory: true })
        .send(options())
    ).value[0];
  let state = await check();
  let expired = false;
  if (
    !state &&
    (await rpc.getBlockHeight({ commitment: "finalized" }).send(options())) >
      BigInt(receipt.lastHeight)
  ) {
    state = await check();
    expired = !state;
  }
  const status =
    expired || state?.err
      ? "failed"
      : state?.confirmationStatus === "confirmed" || state?.confirmationStatus === "finalized"
        ? "confirmed"
        : "pending";
  const updated: DemoBuyReceipt = { ...receipt, status };
  saveBuyReceipt(buyer, updated);
  return updated;
}
