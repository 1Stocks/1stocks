import { getBase64Decoder, getBase64Encoder, signature } from "@solana/kit";
import { HttpError } from "@/lib/http-client";
import {
  buyReceipts,
  reconcileBuy,
  saveBuyReceipt,
  type DemoBuyReceipt,
} from "@/lib/solana/demo-buy-receipts";
import { checkTransfer } from "@/features/devnet-demo/model/devnet-transfer";
import {
  prepareMockDevnetOrder,
  submitDelegatedDevnetOrder,
  submitMockDevnetOrder,
} from "@/services/mock-devnet.service";
import type { MockDevnetSigner } from "@/types/mock-devnet.types";
import type { Review } from "./buy-types";

export async function confirmDevnetOrder(
  owner: string,
  review: Review,
  proof: MockDevnetSigner | string,
  signal: AbortSignal,
) {
  const { quote, set } = review;
  for (const receipt of buyReceipts(owner)) {
    if (receipt.source !== "mock-devnet" && !receipt.quoteId.startsWith("devnet.")) continue;
    if (receipt.status !== "pending" && receipt.quoteId !== quote.quoteId) continue;
    const checked = await reconcileBuy(owner, receipt);
    if (checked.status === "pending") throw new HttpError(409, "ORDER_PENDING", null);
    if (checked.status === "confirmed") {
      if (checked.quoteId === quote.quoteId) return checked.signature;
      throw new HttpError(409, "ORDER_ALREADY_SETTLED", null);
    }
  }
  signal.throwIfAborted();
  if (Date.parse(quote.expiresAt) <= Date.now()) throw new HttpError(409, "QUOTE_EXPIRED", null);
  const order =
    typeof proof === "string"
      ? await submitDelegatedDevnetOrder(quote.quoteId, proof, signal)
      : await prepareAndSubmit(quote, proof, signal);
  const orderSignature = signature(order.signature);
  const receipt: DemoBuyReceipt = {
    source: "mock-devnet",
    quoteId: quote.quoteId,
    signature: orderSignature,
    lastHeight: order.lastValidBlockHeight,
    side: set.side,
    amount: set.side === "sell" ? quote.output.amountAtomic : set.amount,
    token: quote.token,
    output: quote.output.amountAtomic,
    timestamp: Date.now(),
    status: "pending",
  };
  saveBuyReceipt(owner, receipt);
  const status = await checkTransfer(orderSignature).catch(() => "pending" as const);
  if (status !== "pending") saveBuyReceipt(owner, { ...receipt, status });
  if (status !== "confirmed")
    throw new HttpError(409, status === "pending" ? "ORDER_PENDING" : "ORDER_FAILED", null);
  return order.signature;
}

async function prepareAndSubmit(
  quote: Review["quote"],
  sign: MockDevnetSigner,
  signal: AbortSignal,
) {
  const { transaction } = await prepareMockDevnetOrder(quote.quoteId, signal);
  const signed = await sign(new Uint8Array(getBase64Encoder().encode(transaction))).catch(() => {
    throw new HttpError(409, "DEVNET_SIGNATURE_REQUIRED", null);
  });
  signal.throwIfAborted();
  if (Date.parse(quote.expiresAt) <= Date.now()) throw new HttpError(409, "QUOTE_EXPIRED", null);
  return submitMockDevnetOrder(quote.quoteId, getBase64Decoder().decode(signed), signal);
}
