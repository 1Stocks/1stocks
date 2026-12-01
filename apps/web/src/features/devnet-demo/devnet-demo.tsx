"use client";

import type { DemoToken } from "@1stocks/asset-catalog/demo";
import { useSignTransaction, useWallets } from "@privy-io/react-auth/solana";
import { isAddress, type Address, type Signature } from "@solana/kit";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { formatAtomic } from "@/features/buy-stock/quote-display";
import { SignInControl } from "@/features/account/components/account-menu";
import { useWalletSession } from "@/features/account/use-wallet-session";
import { panel, primaryButton, secondaryButton } from "@/components/layout/legacy-styles";
import { useActiveLocale } from "@/i18n/use-locale";
import {
  checkTransfer,
  confirmedTokenBalance,
  type DemoTransferCode,
  DemoTransferError,
  prepareTransfer,
  signedTransferSignature,
  submitTransfer,
} from "./devnet-transfer";

function transferError(
  code: DemoTransferCode,
  t: ReturnType<typeof useTranslations<"devnetDemo">>,
) {
  switch (code) {
    case "SAME_RECIPIENT":
      return t("errors.sameRecipient");
    case "ACCOUNT_UNAVAILABLE":
      return t("errors.accountUnavailable");
    case "INSUFFICIENT_BALANCE":
      return t("errors.insufficientBalance");
    case "INSUFFICIENT_SOL":
      return t("errors.insufficientSol");
    case "MESSAGE_CHANGED":
      return t("errors.messageChanged");
    default: {
      const unreachable: never = code;
      return unreachable;
    }
  }
}

export function DevnetDemo({ mint, tokens }: { mint: Address | null; tokens: DemoToken[] }) {
  const t = useTranslations("devnetDemo");
  const account = useTranslations("account");
  const [selection, setSelection] = useState<Address>();
  const [changingDisabled, setChangingDisabled] = useState(false);
  const active = tokens.find((token) => token.mint === selection) ?? tokens[0];
  const selectedMint = active?.mint ?? mint;
  const session = useWalletSession();
  if (!selectedMint) return <p>{t("mintMissing")}</p>;
  if (session.status === "unconfigured") return <p>{t("signInRequired")}</p>;
  if (session.status !== "signed-in") return <SignInControl className={primaryButton} />;
  if (session.wallet.status === "loading") return <p role="status">{account("preparingWallet")}</p>;
  if (session.wallet.status === "unavailable")
    return (
      <button type="button" className={secondaryButton} onClick={session.wallet.retry}>
        {t("retryWallet")}
      </button>
    );
  if (!isAddress(session.wallet.address)) return <p role="alert">{t("invalidAddress")}</p>;
  return (
    <>
      {tokens.length > 0 && (
        <label className="grid gap-2 text-sm">
          {t("tokenLabel")}
          <select
            value={active?.mint}
            disabled={changingDisabled}
            onChange={(event) => {
              if (isAddress(event.target.value)) setSelection(event.target.value);
            }}
            className="rounded-lg border border-solid border-landing-border bg-landing-card p-2"
          >
            {tokens.map((token) => (
              <option key={token.mint} value={token.mint}>
                {token.symbol}
              </option>
            ))}
          </select>
        </label>
      )}
      <TransferForm
        key={`${session.wallet.address}:${selectedMint}`}
        mint={selectedMint}
        from={session.wallet.address}
        onLock={setChangingDisabled}
      />
    </>
  );
}

function TransferForm({
  mint,
  from,
  onLock,
}: {
  mint: Address;
  from: Address;
  onLock: (locked: boolean) => void;
}) {
  const t = useTranslations("devnetDemo");
  const locale = useActiveLocale();
  const { wallets } = useWallets();
  const { signTransaction } = useSignTransaction();
  const wallet = wallets.find((item) => item.address === from);
  const [recipient, setRecipient] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [phase, setPhase] = useState<
    "idle" | "signing" | "checking" | "pending" | "confirmed" | "failed"
  >("idle");
  const [signature, setSignature] = useState<Signature>();
  const [error, setError] = useState("");
  const [beforeBalance, setBeforeBalance] = useState<string>();
  const [afterBalance, setAfterBalance] = useState<string>();
  const running = useRef(false);
  const busy = phase === "signing" || phase === "checking";
  const locked = busy || phase === "pending" || phase === "confirmed";

  async function confirm(sig: Signature) {
    setPhase("checking");
    try {
      const status = await checkTransfer(sig);
      setPhase(status);
      onLock(status === "pending");
      if (status === "confirmed") {
        const balance = await confirmedTokenBalance(from, mint).catch(() => null);
        if (balance) setAfterBalance(formatAtomic(balance.amount, balance.decimals, locale));
      }
    } catch {
      setPhase("pending");
    }
  }

  async function transfer() {
    if (!wallet || !agreed || locked || running.current) return;
    running.current = true;
    onLock(true);
    setPhase("signing");
    setError("");
    setSignature(undefined);
    let sig: Signature | undefined;
    try {
      const { transaction, balance } = await prepareTransfer(from, mint, recipient.trim());
      setBeforeBalance(formatAtomic(balance.amount, balance.decimals, locale));
      const { signedTransaction } = await signTransaction({
        transaction,
        wallet,
        chain: "solana:devnet",
        options: { uiOptions: { showWalletUIs: true } },
      });
      sig = signedTransferSignature(signedTransaction, transaction);
      setSignature(sig);
      await submitTransfer(signedTransaction);
      await confirm(sig);
    } catch (problem) {
      if (sig) {
        setPhase("pending");
        setError(t("errors.unverified"));
      } else {
        setPhase("idle");
        onLock(false);
        setError(
          problem instanceof DemoTransferError
            ? transferError(problem.code, t)
            : t("errors.notSent"),
        );
      }
    } finally {
      running.current = false;
    }
  }

  return (
    <form
      className={`${panel} grid gap-4`}
      onSubmit={(event) => {
        event.preventDefault();
        void transfer();
      }}
    >
      <p className="text-sm wrap-anywhere">
        {t.rich("mint", {
          mint,
          code: (chunks) => <code>{chunks}</code>,
        })}
      </p>
      <label className="grid gap-2 text-sm">
        {t("recipient")}
        <input
          required
          value={recipient}
          onChange={(event) => setRecipient(event.target.value)}
          disabled={locked}
          autoComplete="off"
          maxLength={44}
          className="rounded-lg border border-solid border-landing-border bg-landing-canvas p-3 text-landing-text"
        />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={agreed}
          disabled={locked}
          onChange={(event) => setAgreed(event.target.checked)}
        />
        {t("agree")}
      </label>
      <button
        type="submit"
        className={primaryButton}
        disabled={!wallet || !agreed || !isAddress(recipient.trim()) || locked}
      >
        {t("submit")}
      </button>
      {!wallet && <p role="status">{t("walletNotReady")}</p>}
      {busy && <p role="status">{phase === "checking" ? t("confirming") : t("signing")}</p>}
      {phase === "confirmed" && <p role="status">{t("confirmed")}</p>}
      {phase === "confirmed" && afterBalance !== undefined && (
        <p className="text-sm">
          {t("balances", { before: beforeBalance ?? "", after: afterBalance })}
        </p>
      )}
      {phase === "failed" && <p role="alert">{t("failed")}</p>}
      {phase === "pending" && signature && (
        <button type="button" className={secondaryButton} onClick={() => void confirm(signature)}>
          {t("recheck")}
        </button>
      )}
      {error && <p role="alert">{error}</p>}
      {signature && (
        <a
          href={`https://explorer.solana.com/tx/${signature}?cluster=devnet`}
          target="_blank"
          rel="noreferrer"
          className="wrap-anywhere text-landing-accent"
        >
          {t("explorer", { signature })}
        </a>
      )}
    </form>
  );
}
