"use client";

import { useTranslations } from "next-intl";
import type { FundingBasis, MultichainOffer, MultichainPreview, QuoteFee } from "@1stocks/shared";
import { formatAtomic } from "../quote-display";
import styles from "../buy-stock-page.module.css";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime, formatDecimalPoint } from "@/lib/formatters";
import type { Locale } from "@/i18n/config";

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

function feeItems(
  items: QuoteFee[],
  kind: "fee" | "gas",
  t: ReturnType<typeof useTranslations<"buyStock">>,
  locale: Locale,
) {
  if (!items.length) return <p>{t("multichain.notItemized")}</p>;
  return (
    <ul className="m-0 grid gap-1 pl-5">
      {items.map((fee, index) => {
        const values = {
          name: fee.name,
          amount: formatAtomic(fee.amount.amountAtomic, fee.amount.decimals, locale),
          symbol: fee.amount.symbol,
        };
        const line =
          kind === "fee" && fee.included === true
            ? t("multichain.feeIncluded", values)
            : kind === "fee" && fee.included === false
              ? t("multichain.feeExcluded", values)
              : t("multichain.feeLine", values);
        return (
          <li key={index} className="wrap-anywhere">
            {line}
          </li>
        );
      })}
    </ul>
  );
}

type Offer = Extract<MultichainOffer, { status: "quoted" }>;

function NetworkOffer({ offer }: { offer: Offer }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const requirements = offer.walletRequirements;
  const exposure = offer.shareExposure;
  const routeValues = {
    source: requirements.sourceWallet,
    destination: requirements.destinationWallet,
    tool: offer.route.tool ?? "",
  };
  const route =
    requirements.destinationGas === "same-chain"
      ? offer.route.tool
        ? t("multichain.sameChainTool", routeValues)
        : t("multichain.sameChain", routeValues)
      : offer.route.tool
        ? t("multichain.crossChainTool", routeValues)
        : t("multichain.crossChain", routeValues);
  return (
    <li className="grid gap-2 border-t border-solid border-landing-border pt-3">
      <h4>
        {offer.token} · {offer.network}
      </h4>
      <p>{route}</p>
      <p className="wrap-anywhere">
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
              <a href={exposure.source} className="text-landing-accent hover:underline">
                {chunks}
              </a>
            ),
          })}
        </p>
      ) : (
        <p>{t("multichain.exposureUnverified")}</p>
      )}
      <details>
        <summary className="cursor-pointer">
          {offer.costData === "partial" ? t("multichain.partialCosts") : t("multichain.lifiCosts")}
        </summary>
        <div className="mt-2 grid gap-2 text-sm">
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
        </div>
      </details>
    </li>
  );
}

export function MultichainQuotes({ preview, now }: { preview: MultichainPreview; now: number }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const benchmark = preview.benchmark;
  const current = benchmark && Date.parse(benchmark.expiresAt) > now;
  const quoted = preview.offers.filter((offer) => offer.status === "quoted");
  const unavailable = preview.offers.filter((offer) => offer.status === "unavailable");
  const bases = [
    "solana-usdc",
    "ethereum-prefunded-usdc",
    "bnb-prefunded-binance-peg-usdc",
  ] as const satisfies readonly FundingBasis[];

  return (
    <section className={styles.panel} aria-labelledby="apple-multichain">
      <h2 id="apple-multichain">{t("multichain.title")}</h2>
      <p>{t("multichain.intro")}</p>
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
            if (!offers.length) return null;
            return (
              <div key={basis} className="grid gap-3">
                <h3>{fundingLabel(basis, t)}</h3>
                <p>
                  {t("multichain.hypotheticalFunding", {
                    amount: formatAtomic(
                      offers[0].funding.amountAtomic,
                      offers[0].funding.decimals,
                      locale,
                    ),
                  })}
                </p>
                <ul className="m-0 grid list-none gap-4 p-0">
                  {offers.map((offer) => (
                    <NetworkOffer offer={offer} key={offer.token + offer.network} />
                  ))}
                </ul>
              </div>
            );
          })}
          {unavailable.length > 0 && (
            <div>
              <h3>{t("multichain.unavailableTitle")}</h3>
              <ul className="m-0 pl-5">
                {unavailable.map((offer) => (
                  <li key={offer.token + offer.network}>
                    {offer.token} · {offer.network}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
