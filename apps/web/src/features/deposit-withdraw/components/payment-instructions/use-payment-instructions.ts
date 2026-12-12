"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getBase64Decoder, getBase64Encoder, signature } from "@solana/kit";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { readTransferStatus } from "@/features/devnet-demo/model/devnet-transfer";
import { HttpError } from "@/lib/http-client";
import { saveDepositReceipt } from "@/lib/solana/demo-deposit-receipts";
import { confirmMockDeposit } from "@/services/mock-deposit.service";
import type { MockDevnetSigner } from "@/types/mock-devnet.types";
import type { MockDeposit, MockDepositSettlement } from "@/types/mock-deposit.types";
import { settleDeposit } from "../../model/use-deposit-draft";

export function usePaymentInstructions(draft: MockDeposit, settlement?: MockDepositSettlement) {
  const client = useQueryClient();
  const wallet = useWalletSession();
  const owner = walletSolanaAddress(wallet);
  const managed = wallet.status === "signed-in" && Boolean(wallet.managedDevnet);
  const walletMatches = !draft.owner || owner === draft.owner;
  const [expired, setExpired] = useState(() => Date.now() >= draft.expiresAt);
  const userId = wallet.status === "signed-in" ? wallet.userId : undefined;
  const walletContext = useRef<{ owner?: string; userId?: string }>({ owner, userId });

  useLayoutEffect(() => {
    const current = { owner, userId };
    walletContext.current = current;
    return () => {
      if (walletContext.current === current) walletContext.current = {};
    };
  }, [owner, userId]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setExpired(true),
      Math.max(0, draft.expiresAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [draft.expiresAt]);

  const submit = useMutation({
    mutationFn: async (sign?: MockDevnetSigner) => {
      if (Date.now() >= draft.expiresAt) throw new HttpError(409, "DEPOSIT_EXPIRED", null);
      if (!draft.transaction) return confirmMockDeposit(draft.ticket);
      if (!walletMatches || wallet.status !== "signed-in" || (!sign && !managed)) {
        throw new HttpError(401, "UNAUTHORIZED", null);
      }
      const activeWallet = walletContext.current;
      const token = await wallet.getAccessToken();
      if (!token || walletContext.current !== activeWallet) {
        throw new HttpError(401, "UNAUTHORIZED", null);
      }
      if (managed) return confirmMockDeposit(draft.ticket, undefined, token);
      if (!sign) throw new HttpError(401, "UNAUTHORIZED", null);
      const transaction = new Uint8Array(getBase64Encoder().encode(draft.transaction));
      const signed = getBase64Decoder().decode(await sign(transaction));
      if (walletContext.current !== activeWallet) throw new HttpError(401, "UNAUTHORIZED", null);
      if (Date.now() >= draft.expiresAt) throw new HttpError(409, "DEPOSIT_EXPIRED", null);
      return confirmMockDeposit(draft.ticket, signed, token);
    },
    onError: (error) => {
      if (error instanceof HttpError && error.code === "SIGNER_REQUIRED") {
        void client.invalidateQueries({ queryKey: ["devnet-signer"] });
      }
    },
    onSuccess: (receipt) => {
      if (receipt.status === "submitted" && draft.owner) {
        saveDepositReceipt(draft.owner, {
          signature: signature(receipt.signature),
          lastHeight: receipt.lastValidBlockHeight,
          amountIdr: draft.amountIdr,
          timestamp: Date.now(),
          status: "pending",
        });
      }
      settleDeposit(draft, receipt);
    },
  });

  const sent = settlement?.status === "submitted" ? settlement : undefined;
  const status = useQuery({
    queryKey: ["mock-deposit-status", sent?.signature],
    enabled: Boolean(sent && walletMatches),
    queryFn: ({ signal }) => {
      if (!sent) throw new Error("Deposit has not been submitted");
      return readTransferStatus(
        signature(sent.signature),
        BigInt(sent.lastValidBlockHeight),
        signal,
      );
    },
    refetchInterval: (query) =>
      !query.state.data || query.state.data === "pending" ? 2_500 : false,
    retry: false,
  });
  const credited =
    walletMatches && (settlement?.status === "credited" || status.data === "confirmed");
  const failed = status.data === "failed";

  useEffect(() => {
    if (sent && draft.owner && (credited || failed)) {
      saveDepositReceipt(draft.owner, {
        signature: signature(sent.signature),
        lastHeight: sent.lastValidBlockHeight,
        amountIdr: draft.amountIdr,
        timestamp: Date.now(),
        status: credited ? "confirmed" : "failed",
      });
    }
    if (!credited) return;
    if (sent) settleDeposit(draft, { status: "credited", signature: sent.signature });
    if (draft.owner)
      void client.invalidateQueries({ queryKey: ["mock-devnet-wallet", draft.owner] });
    void client.invalidateQueries({ queryKey: ["home-dashboard"] });
    void client.invalidateQueries({ queryKey: ["trading-profile"] });
    void client.invalidateQueries({ queryKey: ["mock-portfolio"] });
    void client.invalidateQueries({ queryKey: ["devnet-buy-history"] });
  }, [client, credited, draft, failed, sent]);

  return {
    walletMatches,
    managed,
    expired:
      expired || (submit.error instanceof HttpError && submit.error.code === "DEPOSIT_EXPIRED"),
    submit,
    credited,
    failed,
    statusError: status.isError,
    retryStatus: status.refetch,
    submitted: Boolean(sent),
    signature: settlement?.signature,
  };
}
