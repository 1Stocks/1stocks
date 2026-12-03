"use client";

import type { DemoToken } from "@1stocks/asset-catalog/demo";
import { useSignTransaction, useWallets } from "@privy-io/react-auth/solana";
import type { Address, Signature } from "@solana/kit";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useReducer, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { formatAtomic } from "@/features/buy-stock/model/quote-display";
import { useActiveLocale } from "@/i18n/use-locale";
import {
  devnetDemoSchema,
  type DevnetDemoForm,
  type DevnetDemoValues,
} from "./model/devnet-demo-schema";
import {
  checkTransfer,
  confirmedTokenBalance,
  type DemoTransferCode,
  DemoTransferError,
  prepareTransfer,
  signedTransferSignature,
  submitTransfer,
} from "./model/devnet-transfer";

export type TransferPhase = "idle" | "signing" | "checking" | "pending" | "confirmed" | "failed";

export type DevnetTransferError = DemoTransferCode | "unverified" | "notSent";

type TransferState = {
  phase: TransferPhase;
  signature?: Signature;
  error?: DevnetTransferError;
  beforeBalance?: string;
  afterBalance?: string;
};

type TransferAction =
  | { type: "start" }
  | { type: "beforeBalance"; beforeBalance: string }
  | { type: "signed"; signature: Signature }
  | { type: "checking" }
  | { type: "resolved"; status: "pending" | "confirmed" | "failed" }
  | { type: "afterBalance"; afterBalance: string }
  | { type: "confirmFailed" }
  | { type: "unverified" }
  | { type: "sendFailed"; error: DemoTransferCode | "notSent" }
  | { type: "reset" };

const initialTransferState: TransferState = { phase: "idle" };

function transferReducer(state: TransferState, action: TransferAction): TransferState {
  switch (action.type) {
    case "start":
      return { phase: "signing" };
    case "beforeBalance":
      return { ...state, beforeBalance: action.beforeBalance };
    case "signed":
      return { ...state, signature: action.signature };
    case "checking":
      return { ...state, phase: "checking" };
    case "resolved":
      return { ...state, phase: action.status };
    case "afterBalance":
      if (state.phase !== "confirmed") return state;
      return { ...state, afterBalance: action.afterBalance };
    case "confirmFailed":
      return { ...state, phase: "pending" };
    case "unverified":
      return { ...state, phase: "pending", error: "unverified" };
    case "sendFailed":
      return { phase: "idle", error: action.error };
    case "reset":
      return initialTransferState;
    default: {
      const unreachable: never = action;
      return unreachable;
    }
  }
}

export function useDevnetDemo({
  mint,
  tokens,
  from,
}: {
  mint: Address;
  tokens: DemoToken[];
  from: Address;
}) {
  const t = useTranslations("devnetDemo");
  const locale = useActiveLocale();
  const { wallets } = useWallets();
  const { signTransaction } = useSignTransaction();
  const wallet = wallets.find((item) => item.address === from);
  const [selection, setSelection] = useState<Address>();
  const [transfer, dispatch] = useReducer(transferReducer, initialTransferState);
  const running = useRef(false);
  const form = useForm<DevnetDemoForm, unknown, DevnetDemoValues>({
    resolver: zodResolver(devnetDemoSchema),
    defaultValues: { recipient: "", agreed: false },
  });
  const active = tokens.find((token) => token.mint === selection) ?? tokens[0];
  const selectedMint = active?.mint ?? mint;
  const { phase } = transfer;
  const busy = phase === "signing" || phase === "checking";
  const locked = busy || phase === "pending" || phase === "confirmed";
  const changingDisabled = busy || phase === "pending";

  function selectToken(value: Address) {
    if (changingDisabled || value === selectedMint) return;
    setSelection(value);
    dispatch({ type: "reset" });
    form.reset();
  }

  async function confirm(sig: Signature) {
    dispatch({ type: "checking" });
    try {
      const status = await checkTransfer(sig);
      dispatch({ type: "resolved", status });
      if (status !== "confirmed") return;
      toast.success(t("confirmed"), { id: sig });
      const balance = await confirmedTokenBalance(from, selectedMint).catch(() => null);
      if (!balance) return;
      dispatch({
        type: "afterBalance",
        afterBalance: formatAtomic(balance.amount, balance.decimals, locale),
      });
    } catch {
      dispatch({ type: "confirmFailed" });
    }
  }

  async function transferTo(values: DevnetDemoValues) {
    if (!wallet || !values.agreed || locked || running.current) return;
    running.current = true;
    dispatch({ type: "start" });
    let sig: Signature | undefined;
    try {
      const { transaction, balance } = await prepareTransfer(
        from,
        selectedMint,
        values.recipient.trim(),
      );
      dispatch({
        type: "beforeBalance",
        beforeBalance: formatAtomic(balance.amount, balance.decimals, locale),
      });
      const { signedTransaction } = await signTransaction({
        transaction,
        wallet,
        chain: "solana:devnet",
        options: { uiOptions: { showWalletUIs: true } },
      });
      sig = signedTransferSignature(signedTransaction, transaction);
      dispatch({ type: "signed", signature: sig });
      await submitTransfer(signedTransaction);
      await confirm(sig);
    } catch (problem) {
      if (sig) {
        dispatch({ type: "unverified" });
      } else {
        dispatch({
          type: "sendFailed",
          error: problem instanceof DemoTransferError ? problem.code : "notSent",
        });
      }
    } finally {
      running.current = false;
    }
  }

  function recheck() {
    if (!transfer.signature || running.current) return;
    running.current = true;
    void confirm(transfer.signature).finally(() => {
      running.current = false;
    });
  }

  return {
    tokens,
    selectedMint,
    changingDisabled,
    selectToken,
    form,
    walletReady: Boolean(wallet),
    phase,
    busy,
    locked,
    signature: transfer.signature,
    error: transfer.error,
    beforeBalance: transfer.beforeBalance,
    afterBalance: transfer.afterBalance,
    submit: transferTo,
    recheck,
  };
}
