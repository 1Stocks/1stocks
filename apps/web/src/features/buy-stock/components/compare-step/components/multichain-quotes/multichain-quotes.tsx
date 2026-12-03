"use client";

import { useTranslations } from "next-intl";
import type { FundingBasis, MultichainOffer, MultichainPreview, QuoteFee } from "@1stocks/shared";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item";
import type { Locale } from "@/i18n/config";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime, formatDecimalPoint } from "@/lib/formatters";
import { formatAtomic } from "../../../../model/quote-display";

function fundingLabel(basis: FundingBasis, t: ReturnType<typeof useTranslations<"buyStock">>) {
  switch (basis) {
    case "solana-usdc":
      return t("multichain.funding.solana");
    case "ethereum-prefunded-usdc":
      return t("multichain.funding.ethereum");
    case "bnb-prefunded-binance-peg-usdc":
      return t("multichain.funding.bnb");
    default: {
      const unreachable: never = basis;
      return unreachable;
    }
  }
}

function feeLine(
  fee: QuoteFee,
  kind: "fee" | "gas",
  t: ReturnType<typeof useTranslations<"buyStock">>,
  locale: Locale,
) {
  const values = {
    name: fee.name,
    amount: formatAtomic(fee.amount.amountAtomic, fee.amount.decimals, locale),
    symbol: fee.amount.symbol,
  };
  if (kind === "gas" || fee.included === undefined) return t("multichain.feeLine", values);
  switch (fee.included) {
    case true:
      return t("multichain.feeIncluded", values);
    case false:
      return t("multichain.feeExcluded", values);
    default: {
      const unreachable: never = fee.included;
      return unreachable;
    }
  }
}

function feeItems(
  items: QuoteFee[],
  kind: "fee" | "gas",
  t: ReturnType<typeof useTranslations<"buyStock">>,
  locale: Locale,
) {
  if (!items.length) return <p>{t("multichain.notItemized")}</p>;
  return (
    <ul className="m-0 grid gap-1 pl-5">
      {items.map((fee, index) => (
        <li key={`${fee.name}-${index}`} className="wrap-anywhere">
          {feeLine(fee, kind, t, locale)}
        </li>
      ))}
    </ul>
  );
}

type Offer = Extract<MultichainOffer, { status: "quoted" }>;

function routeCopy(offer: Offer, t: ReturnType<typeof useTranslations<"buyStock">>) {
  const requirements = offer.walletRequirements;
  const values = {
    source: requirements.sourceWallet,
    destination: requirements.destinationWallet,
    tool: offer.route.tool ?? "",
  };
  const sameChain = requirements.destinationGas === "same-chain";
  if (sameChain && offer.route.tool) return t("multichain.sameChainTool", values);
  if (sameChain) return t("multichain.sameChain", values);
  if (offer.route.tool) return t("multichain.crossChainTool", values);
  return t("multichain.crossChain", values);
}

function NetworkOffer({ offer }: { offer: Offer }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const requirements = offer.walletRequirements;
  const exposure = offer.shareExposure;
  return (
    <Item variant="outline" className="items-start">
      <ItemContent className="gap-2">
        <ItemTitle className="whitespace-normal">
          {offer.token} · {offer.network}
        </ItemTitle>
        <p>{routeCopy(offer, t)}</p>
        <p className="font-mono wrap-anywhere tabular-nums">
          {t("multichain.estimate", {
            amount: formatAtomic(offer.output.amountAtomic, offer.output.decimals, locale),
            minimum: formatAtomic(offer.minimumOutputAtomic, offer.output.decimals, locale),
            token: offer.token,
          })}
        </p>
        {exposure ? (
          <p className="wrap-anywhere">
            {t.rich("multichain.exposure", {
              estimate: formatAtomic(exposure.estimateAtomic, exposure.decimals, locale),
              minimum: formatAtomic(exposure.minimumAtomic, exposure.decimals, locale),
              source: (chunks) => (
                <a href={exposure.source} className="text-primary underline underline-offset-4">
                  {chunks}
                </a>
              ),
            })}
          </p>
        ) : (
          <p>{t("multichain.exposureUnverified")}</p>
        )}
        <Collapsible>
          <CollapsibleTrigger className="text-left text-sm text-muted-foreground">
            {offer.costData === "partial"
              ? t("multichain.partialCosts")
              : t("multichain.lifiCosts")}
          </CollapsibleTrigger>
          <CollapsibleContent className="grid gap-2 pt-2 text-sm">
            <p>
              {requirements.destinationGas === "unverified"
                ? t("multichain.sourceGasUnverified", { asset: requirements.sourceGasAsset })
                : t("multichain.sourceGas", { asset: requirements.sourceGasAsset })}
            </p>
            <div>
              <strong>{t("multichain.routeFees")}</strong>
              {feeItems(offer.feeCosts, "fee", t, locale)}
            </div>
            <div>
              <strong>{t("multichain.gasEstimate")}</strong>
              {feeItems(offer.gasCosts, "gas", t, locale)}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </ItemContent>
    </Item>
  );
}

const bases = [
  "solana-usdc",
  "ethereum-prefunded-usdc",
  "bnb-prefunded-binance-peg-usdc",
] as const satisfies readonly FundingBasis[];

export function MultichainQuotes({ preview, now }: { preview: MultichainPreview; now: number }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const benchmark = preview.benchmark;
  const current = benchmark !== null && Date.parse(benchmark.expiresAt) > now;
  const quoted = preview.offers.filter((offer) => offer.status === "quoted");
  const unavailable = preview.offers.filter((offer) => offer.status === "unavailable");

  return (
    <Card aria-labelledby="multichain-quotes">
      <CardHeader>
        <CardTitle id="multichain-quotes">{t("multichain.title")}</CardTitle>
        <CardDescription>{t("multichain.intro")}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {!benchmark ? (
          <p>{t("multichain.benchmarkMissing")}</p>
        ) : !current ? (
          <p>{t("multichain.expired")}</p>
        ) : (
          <>
            <p>
              {t.rich("multichain.budget", {
                budget: `Rp${formatAtomic(benchmark.idrBudgetAtomic, 2, locale)}`,
                minimum: formatAtomic(benchmark.minimumUsdcAtomic, 6, locale),
                time: formatDateTime(benchmark.fetchedAt, locale, { timeStyle: "medium" }),
                fetched: (chunks) => <time dateTime={benchmark.fetchedAt}>{chunks}</time>,
              })}
            </p>
            <p>
              {t("multichain.rate", {
                rate: formatDecimalPoint(benchmark.minimumRateUsdcPerIdrx, locale),
              })}
            </p>
            {bases.map((basis) => {
              const offers = quoted.filter((offer) => offer.fundingBasis === basis);
              const first = offers[0];
              if (!first) return null;
              return (
                <div key={basis} className="grid gap-3">
                  <h3 className="text-sm font-medium">{fundingLabel(basis, t)}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t("multichain.hypotheticalFunding", {
                      amount: formatAtomic(
                        first.funding.amountAtomic,
                        first.funding.decimals,
                        locale,
                      ),
                    })}
                  </p>
                  <ItemGroup>
                    {offers.map((offer) => (
                      <NetworkOffer offer={offer} key={offer.token + offer.network} />
                    ))}
                  </ItemGroup>
                </div>
              );
            })}
            {unavailable.length > 0 ? (
              <div className="grid gap-2">
                <h3 className="text-sm font-medium">{t("multichain.unavailableTitle")}</h3>
                <ItemGroup>
                  {unavailable.map((offer) => (
                    <Item key={offer.token + offer.network} variant="muted">
                      <ItemContent>
                        <ItemTitle>
                          {offer.token} · {offer.network}
                        </ItemTitle>
                      </ItemContent>
                    </Item>
                  ))}
                </ItemGroup>
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
