import { isSignature, signature as parseSignature } from "@solana/kit";
import { z } from "zod";
import { readTransferStatus } from "@/features/devnet-demo/model/devnet-transfer";

const shape = z.object({
  amountIdr: z.number().int().positive(),
  lastHeight: z.string().regex(/^\d+$/),
  signature: z.string().refine(isSignature).transform(parseSignature),
  timestamp: z.number().int(),
  status: z.enum(["pending", "confirmed", "failed"]),
});

export type DemoDepositReceipt = z.infer<typeof shape>;
const prefix = (owner: string) => `1stocks:devnet-deposit:v1:${owner}:`;

export function depositReceipts(owner: string) {
  const receipts: DemoDepositReceipt[] = [];
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix(owner))) continue;
      try {
        const receipt = shape.safeParse(JSON.parse(localStorage.getItem(key) ?? "null"));
        if (receipt.success && key === prefix(owner) + receipt.data.signature) {
          receipts.push(receipt.data);
        }
      } catch {
        // Ignore a damaged display record.
      }
    }
  } catch {
    // Some browsers disable storage.
  }
  return receipts.sort((a, b) => b.timestamp - a.timestamp);
}

export function saveDepositReceipt(owner: string, receipt: DemoDepositReceipt) {
  try {
    localStorage.setItem(prefix(owner) + receipt.signature, JSON.stringify(receipt));
  } catch {
    // Settlement still succeeds when the browser can't persist its display record.
  }
}

export async function reconcileDeposit(owner: string, receipt: DemoDepositReceipt) {
  if (receipt.status !== "pending") return receipt;
  const status = await readTransferStatus(
    receipt.signature,
    BigInt(receipt.lastHeight),
    AbortSignal.timeout(8_000),
  );
  const updated = { ...receipt, status };
  saveDepositReceipt(owner, updated);
  return updated;
}
