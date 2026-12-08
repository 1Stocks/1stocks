"use client";

import type { DemoToken } from "@1stocks/asset-catalog/demo";
import { isAddress, type Address } from "@solana/kit";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Controller } from "react-hook-form";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { ExternalLink } from "@/components/common/external-link";
import { WalletAddress } from "@/components/common/wallet-address";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { isDevnetFieldError, type DevnetFieldError } from "../../model/devnet-demo-schema";
import { useDevnetDemo, type DevnetTransferError, type TransferPhase } from "../../use-devnet-demo";

type DevnetCopy = ReturnType<typeof useTranslations<"devnetDemo">>;

function fieldMessage(message: string | undefined, t: DevnetCopy) {
  if (!message || !isDevnetFieldError(message)) return null;
  return translatedFieldError(message, t);
}

function translatedFieldError(message: DevnetFieldError, t: DevnetCopy) {
  switch (message) {
    case "recipientRequired":
      return t("errors.recipientRequired");
    case "invalidRecipient":
      return t("errors.invalidRecipient");
    case "consentRequired":
      return t("errors.consentRequired");
    default: {
      const unreachable: never = message;
      return unreachable;
    }
  }
}

function transferErrorMessage(code: DevnetTransferError, t: DevnetCopy) {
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
    case "unverified":
      return t("errors.unverified");
    case "notSent":
      return t("errors.notSent");
    default: {
      const unreachable: never = code;
      return unreachable;
    }
  }
}

function StatusAlert({
  variant,
  children,
}: {
  variant: "info" | "success" | "destructive";
  children: ReactNode;
}) {
  return (
    <Alert variant={variant} role={variant === "destructive" ? "alert" : "status"}>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

function PhaseAlert({ phase, t }: { phase: TransferPhase; t: DevnetCopy }) {
  switch (phase) {
    case "idle":
      return null;
    case "signing":
      return <StatusAlert variant="info">{t("signing")}</StatusAlert>;
    case "checking":
    case "pending":
      return <StatusAlert variant="info">{t("confirming")}</StatusAlert>;
    case "confirmed":
      return <StatusAlert variant="success">{t("confirmed")}</StatusAlert>;
    case "failed":
      return <StatusAlert variant="destructive">{t("failed")}</StatusAlert>;
    default: {
      const unreachable: never = phase;
      return unreachable;
    }
  }
}

function explorerHref(signature: string) {
  return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
}

function DevnetTransfer({
  mint,
  tokens,
  from,
}: {
  mint: Address;
  tokens: DemoToken[];
  from: Address;
}) {
  const t = useTranslations("devnetDemo");
  const transfer = useDevnetDemo({ mint, tokens, from });
  const {
    form,
    selectedMint,
    changingDisabled,
    selectToken,
    walletReady,
    phase,
    busy,
    locked,
    signature,
    error,
    beforeBalance,
    afterBalance,
    submit,
    recheck,
  } = transfer;
  const recipientError = fieldMessage(form.formState.errors.recipient?.message, t);
  const consentError = fieldMessage(form.formState.errors.agreed?.message, t);
  const tokenItems = Object.fromEntries(tokens.map((token) => [token.mint, token.displaySymbol]));

  return (
    <div className="grid gap-4">
      {tokens.length > 0 ? (
        <Field>
          <FieldLabel htmlFor="devnet-token">{t("tokenLabel")}</FieldLabel>
          <Select
            items={tokenItems}
            value={selectedMint}
            disabled={changingDisabled}
            onValueChange={(value) => {
              if (value && isAddress(value)) selectToken(value);
            }}
          >
            <SelectTrigger id="devnet-token" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {tokens.map((token) => (
                <SelectItem key={token.mint} value={token.mint}>
                  {token.displaySymbol}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      ) : null}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {t.rich("mint", {
          mint: selectedMint,
          code: () => <WalletAddress address={selectedMint} />,
        })}
      </div>
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event);
        }}
      >
        <Field data-invalid={recipientError ? true : undefined} data-disabled={locked || undefined}>
          <FieldLabel htmlFor="devnet-recipient">{t("recipient")}</FieldLabel>
          <Controller
            control={form.control}
            name="recipient"
            render={({ field }) => (
              <Input
                id="devnet-recipient"
                name={field.name}
                ref={field.ref}
                value={field.value}
                autoComplete="off"
                maxLength={44}
                disabled={locked}
                aria-invalid={recipientError ? true : undefined}
                aria-describedby={recipientError ? "devnet-recipient-error" : undefined}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
            )}
          />
          {recipientError ? (
            <FieldError id="devnet-recipient-error">{recipientError}</FieldError>
          ) : null}
        </Field>
        <Field
          orientation="horizontal"
          data-invalid={consentError ? true : undefined}
          data-disabled={locked || undefined}
        >
          <Controller
            control={form.control}
            name="agreed"
            render={({ field }) => (
              <Checkbox
                id="devnet-agree"
                name={field.name}
                checked={field.value}
                disabled={locked}
                aria-invalid={consentError ? true : undefined}
                aria-describedby={consentError ? "devnet-agree-error" : undefined}
                onBlur={field.onBlur}
                onCheckedChange={(checked) => field.onChange(checked)}
              />
            )}
          />
          <FieldContent className="min-w-0">
            <FieldLabel htmlFor="devnet-agree" className="w-auto whitespace-normal">
              {t("agree")}
            </FieldLabel>
            {consentError ? <FieldError id="devnet-agree-error">{consentError}</FieldError> : null}
          </FieldContent>
        </Field>
        <Button type="submit" className="w-full" disabled={!walletReady || locked}>
          {busy ? <Spinner aria-hidden /> : null}
          {t("submit")}
        </Button>
        {walletReady ? null : <StatusAlert variant="info">{t("walletNotReady")}</StatusAlert>}
      </form>
      <PhaseAlert phase={phase} t={t} />
      {error ? (
        <StatusAlert variant="destructive">{transferErrorMessage(error, t)}</StatusAlert>
      ) : null}
      {phase === "pending" && signature ? (
        <Button type="button" variant="secondary" onClick={recheck}>
          {t("recheck")}
        </Button>
      ) : null}
      {phase === "confirmed" && afterBalance !== undefined ? (
        <div className="grid gap-2">
          <p className="text-sm text-muted-foreground">{t("balanceSource")}</p>
          <DetailList>
            <DetailRow label={t("balanceBefore")} value={beforeBalance ?? ""} mono />
            <DetailRow label={t("balanceAfter")} value={afterBalance} mono />
          </DetailList>
        </div>
      ) : null}
      {signature ? (
        <div className="grid gap-2">
          <WalletAddress address={signature} />
          <ExternalLink
            className="h-auto max-w-full justify-start text-left break-all whitespace-normal"
            href={explorerHref(signature)}
          >
            {t("explorer", { signature })}
          </ExternalLink>
        </div>
      ) : null}
    </div>
  );
}

export function DevnetDemo({ mint, tokens }: { mint: Address | null; tokens: DemoToken[] }) {
  const t = useTranslations("devnetDemo");
  const account = useTranslations("account");
  const session = useWalletSession();
  const fallbackMint = tokens[0]?.mint ?? mint;

  if (!fallbackMint) {
    return <StatusAlert variant="destructive">{t("mintMissing")}</StatusAlert>;
  }

  if (session.status !== "signed-in") {
    switch (session.status) {
      case "unconfigured":
        return <StatusAlert variant="info">{t("signInRequired")}</StatusAlert>;
      case "loading":
      case "misconfigured":
      case "unavailable":
      case "signed-out":
        return <SignInButton variant="default" />;
      default: {
        const unreachable: never = session;
        return unreachable;
      }
    }
  }

  switch (session.wallet.status) {
    case "loading":
      return <StatusAlert variant="info">{account("preparingWallet")}</StatusAlert>;
    case "unavailable":
      return (
        <Button type="button" variant="secondary" onClick={session.wallet.retry}>
          {t("retryWallet")}
        </Button>
      );
    case "ready":
      break;
    default: {
      const unreachable: never = session.wallet;
      return unreachable;
    }
  }

  const sender =
    session.wallet.source === "embedded" ? session.wallet.address : session.embeddedWalletAddress;
  if (!sender) {
    return <StatusAlert variant="info">{t("embeddedWalletRequired")}</StatusAlert>;
  }
  if (!isAddress(sender)) {
    return <StatusAlert variant="destructive">{t("invalidAddress")}</StatusAlert>;
  }

  return (
    <>
      <DetailList>
        <DetailRow label={t("sender")} value={<WalletAddress address={sender} />} />
      </DetailList>
      <DevnetTransfer key={sender} mint={fallbackMint} tokens={tokens} from={sender} />
    </>
  );
}
