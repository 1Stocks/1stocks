import "server-only";

import {
  getBase64EncodedWireTransaction,
  getSignatureFromTransaction,
  isSolanaError,
  SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE,
  SOLANA_ERROR__TRANSACTION_ERROR__ALREADY_PROCESSED,
  type Transaction,
} from "@solana/kit";
import { mockDevnetRpc, rpcOptions } from "./devnet-config";

export async function submitDevnetTransaction(transaction: Transaction) {
  const signature = getSignatureFromTransaction(transaction);
  try {
    await mockDevnetRpc
      .sendTransaction(getBase64EncodedWireTransaction(transaction), {
        encoding: "base64",
        preflightCommitment: "confirmed",
      })
      .send(rpcOptions());
    return { signature };
  } catch (error) {
    if (
      isSolanaError(error, SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE)
    ) {
      if (isSolanaError(error.cause, SOLANA_ERROR__TRANSACTION_ERROR__ALREADY_PROCESSED)) {
        return { signature };
      }
      const { value } = await mockDevnetRpc
        .getSignatureStatuses([signature], { searchTransactionHistory: true })
        .send(rpcOptions());
      return value[0] && !value[0].err ? { signature } : { code: "PREFLIGHT_FAILED" as const };
    }
    // Transport failures can occur after broadcast. Reconcile using the deterministic signature.
    return { signature };
  }
}
