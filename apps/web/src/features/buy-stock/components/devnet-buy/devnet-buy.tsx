"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { address, type Address } from "@solana/kit";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/common/external-link";
import { useWalletSession, type WalletSession } from "@/features/account/model/use-wallet-session";
import { useActiveLocale } from "@/i18n/use-locale";
import type { DemoBuyConfig } from "@/types/devnet-buy";
import type { Review } from "../../model/buy-types";
import { formatQuantity } from "../../model/quote-format";
import { useDevnetBuy } from "./use-devnet-buy";
export function DevnetBuy({
  review,
  onBack,
  config,
}: {
  review: Review;
  onBack: () => void;
  config: DemoBuyConfig;
}) {
  const session = useWalletSession();
  const t = useTranslations("demoBuy");
  const wallet =
    session.status === "signed-in" &&
    session.wallet.status === "ready" &&
    session.wallet.chain === "solana"
      ? session.wallet.address
      : null;
  if (session.status === "signed-in" && wallet === config.buyer)
    return (
      <WalletBuy
        key={wallet}
        buyer={address(wallet)}
        session={session}
        review={review}
        onBack={onBack}
        config={config}
      />
    );
  return (
    <>
      <p>{t("wallet")}</p>
      <Button onClick={onBack}>{t("back")}</Button>
    </>
  );
}

function WalletBuy({
  buyer,
  session,
  review,
  onBack,
  config,
}: {
  buyer: Address;
  session: Extract<WalletSession, { status: "signed-in" }>;
  review: Review;
  onBack: () => void;
  config: DemoBuyConfig;
}) {
  const t = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const { set, quote } = review;
  const { wallet, busy, problem, receipt, buy, recheck } = useDevnetBuy(
    buyer,
    session,
    review,
    config,
  );
  return (
    <section className="grid gap-3" aria-busy={busy}>
      <h2 className="font-semibold">{t("title")}</h2>
      {receipt ? (
        <>
          <p role="status">{t(receipt.status)}</p>
          <ExternalLink href={`https://explorer.solana.com/tx/${receipt.signature}?cluster=devnet`}>
            {t("explorer")}
          </ExternalLink>
          {receipt.status === "pending" && (
            <Button disabled={busy} onClick={recheck}>
              {t("check")}
            </Button>
          )}
          <Button nativeButton={false} render={<Link href="/history?jenis=beli" />}>
            {t("history")}
          </Button>
          <Button nativeButton={false} render={<Link href="/portfolio" />}>
            {t("portfolio")}
          </Button>
        </>
      ) : (
        <>
          <p>
            {t("terms", {
              input: formatQuantity(set.data.input, locale),
              output: formatQuantity(quote.output, locale),
            })}
          </p>
          <p className="text-sm text-muted-foreground">{t("fees")}</p>
          <Button disabled={busy || !wallet} onClick={buy}>
            {t(busy ? "preparing" : "authorize")}
          </Button>
          {!wallet && <p>{t("wallet")}</p>}
        </>
      )}
      {problem && <p role="alert">{t(problem)}</p>}
      <Button variant="outline" disabled={busy} onClick={onBack}>
        {t("back")}
      </Button>
    </section>
  );
}
