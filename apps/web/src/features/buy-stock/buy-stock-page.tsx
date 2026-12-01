"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  issuerProfiles,
  quotedStock,
  tokenRegistry,
  type IssuerComparisonGap,
  type IssuerEvaluation,
  type IssuerSelection,
  type QuoteAmount,
  type QuoteErrorCode,
  type QuoteFee,
  type StockQuotesResponse,
} from "@1stocks/shared";
import { formatAtomic, isCurrentQuote, readRupiah, type QuotedToken } from "./quote-display";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { useWalletSession } from "@/features/account/use-wallet-session";
import { canPreviewStock } from "@/features/account/session-policy";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { IssuerAnalysis } from "./components/issuer-analysis-card";
import { MultichainQuotes } from "./components/multichain-quotes";
import type { Locale } from "@/i18n/config";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime, formatRupiah } from "@/lib/formatters";
import styles from "./buy-stock-page.module.css";

const presets = [
  { value: "100000", label: "hundredThousand" },
  { value: "500000", label: "fiveHundredThousand" },
  { value: "1000000", label: "oneMillion" },
  { value: "5000000", label: "fiveMillion" },
] as const;

type BuyCopy = ReturnType<typeof useTranslations<"buyStock">>;
type ErrorCopy = ReturnType<typeof useTranslations<"errors">>;
type QuoteProblem =
  | "QUOTE_NOT_CONFIGURED"
  | "INVALID_AMOUNT"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR"
  | "TIMEOUT"
  | "LOAD_FAILED";

const clock = { hour: "2-digit", minute: "2-digit", second: "2-digit" } as const;
const formatTime = (iso: string, locale: Locale) => formatDateTime(iso, locale, clock);
const rupiah = (amount: string, locale: Locale) => formatRupiah(BigInt(amount), locale);
const quantity = (amount: QuoteAmount<string>, locale: Locale) =>
  `${formatAtomic(amount.amountAtomic, amount.decimals, locale)} ${amount.symbol}`;
const minimum = (quote: QuotedToken, locale: Locale) =>
  quantity({ ...quote.output, amountAtomic: quote.minimumOutputAtomic }, locale);
const costPerShare = (value: string, locale: Locale) =>
  formatAtomic(value.replace(".", ""), 2, locale);

function quoteProblem(code: QuoteErrorCode, t: ErrorCopy) {
  switch (code) {
    case "NO_ROUTE":
      return t("quote.noRoute");
    case "TIMEOUT":
      return t("quote.timeout");
    case "RATE_LIMITED":
      return t("quote.rateLimited");
    case "UPSTREAM_ERROR":
      return t("quote.upstream");
    case "BUSY":
      return t("quote.busy");
    default: {
      const unreachable: never = code;
      return unreachable;
    }
  }
}

function problemMessage(problem: QuoteProblem, t: ErrorCopy) {
  switch (problem) {
    case "QUOTE_NOT_CONFIGURED":
      return t("quoteNotConfigured");
    case "INVALID_AMOUNT":
      return t("invalidAmount");
    case "RATE_LIMITED":
      return t("quote.rateLimited");
    case "UPSTREAM_ERROR":
      return t("quote.upstream");
    case "TIMEOUT":
      return t("quote.timeout");
    case "LOAD_FAILED":
      return t("quoteLoadFailed");
    default: {
      const unreachable: never = problem;
      return unreachable;
    }
  }
}

function feeName(name: string, t: BuyCopy) {
  switch (name) {
    case "LIFI Fixed Fee":
      return t("feeNames.lifi");
    case "Rent Exemption Deposit":
      return t("feeNames.rent");
    case "SEND":
      return t("feeNames.send");
    default:
      return name;
  }
}

function feeStatus(included: boolean | undefined, t: BuyCopy) {
  switch (included) {
    case undefined:
      return t("feeStatusUnknown");
    case true:
      return t("feeIncluded");
    case false:
      return t("feeExcluded");
    default: {
      const unreachable: never = included;
      return unreachable;
    }
  }
}

function gapLabel(gap: IssuerComparisonGap, t: BuyCopy) {
  switch (gap) {
    case "ELIGIBILITY_UNVERIFIED":
      return t("gaps.eligibility");
    case "EXPOSURE_UNVERIFIED":
      return t("gaps.exposure");
    case "COST_INCOMPLETE":
      return t("gaps.cost");
    case "BUDGET_EXCEEDED":
      return t("gaps.budget");
    case "PRICE_IMPACT_EXCEEDED":
      return t("gaps.priceImpact");
    default: {
      const unreachable: never = gap;
      return unreachable;
    }
  }
}

function reviewRisk(token: QuotedToken["token"], t: BuyCopy) {
  switch (token) {
    case "AAPLx":
      return t("issuerProfiles.AAPLx.reviewRisk");
    case "AAPLon":
      return t("issuerProfiles.AAPLon.reviewRisk");
    default: {
      const unreachable: never = token;
      return unreachable;
    }
  }
}

type QuoteSet = { amount: string; data: StockQuotesResponse };
type Review = { set: QuoteSet; quote: QuotedToken };
type Step =
  | { name: "detail"; offer?: QuoteSet }
  | { name: "compare"; set: QuoteSet; selected: QuotedToken | null }
  | { name: "review" | "result"; review: Review };

function unavailableDecision(
  reason: Extract<IssuerSelection["decision"], { status: "unavailable" }>["reason"],
  t: BuyCopy,
) {
  switch (reason) {
    case "NO_FRESH_ROUTES":
      return { title: t("decisions.noRoutesTitle"), detail: t("decisions.noRoutesDetail") };
    case "MISSING_COMPARISON_DATA":
      return { title: t("decisions.missingDataTitle"), detail: t("decisions.missingDataDetail") };
    case "INCOMPARABLE_PRODUCTS":
      return { title: t("decisions.incomparableTitle"), detail: t("decisions.incomparableDetail") };
    case "COST_TIE":
      return { title: t("decisions.tieTitle"), detail: t("decisions.tieDetail") };
    case "COST_RANGES_OVERLAP":
      return { title: t("decisions.overlapTitle"), detail: t("decisions.overlapDetail") };
    default: {
      const unreachable: never = reason;
      return unreachable;
    }
  }
}

function describeDecision(decision: IssuerSelection["decision"], t: BuyCopy) {
  switch (decision.status) {
    case "recommended":
      return { title: t("decisions.recommendedTitle"), detail: t("decisions.recommendedDetail") };
    case "only_quotable":
      return { title: t("decisions.onlyTitle"), detail: t("decisions.onlyDetail") };
    case "unavailable":
      return unavailableDecision(decision.reason, t);
    default: {
      const unreachable: never = decision;
      return unreachable;
    }
  }
}

function explainExclusion(
  reason: Extract<IssuerEvaluation, { status: "excluded" }>["reason"],
  t: BuyCopy,
  errors: ErrorCopy,
) {
  switch (reason) {
    case "UNSUPPORTED_SOLANA":
      return t("exclusions.unsupportedSolana");
    case "JURISDICTION_RESTRICTED":
      return t("exclusions.jurisdiction");
    case "PRODUCT_RESTRICTED":
      return t("exclusions.product");
    case "QUOTE_EXPIRED":
      return t("exclusions.expired");
    case "NO_ROUTE":
    case "TIMEOUT":
    case "RATE_LIMITED":
    case "UPSTREAM_ERROR":
    case "BUSY":
      return quoteProblem(reason, errors);
    default: {
      const unreachable: never = reason;
      return unreachable;
    }
  }
}

function findQuote(set: QuoteSet, quoteId: string, token: QuotedToken["token"]) {
  return set.data.quotes.find(
    (quote): quote is QuotedToken =>
      quote.status === "quoted" && quote.token === token && quote.quoteId === quoteId,
  );
}

function summarizeOffer(
  set: QuoteSet,
  now: number,
  t: BuyCopy,
): { title: string; detail: string; quote?: QuotedToken } {
  const { decision, candidates } = set.data.selection;
  if (
    decision.status === "recommended" &&
    !candidates.every(
      (candidate) => candidate.status === "excluded" || isCurrentCandidate(set, candidate, now),
    )
  ) {
    return {
      title: t("decisions.comparisonExpiredTitle"),
      detail: t("decisions.comparisonExpiredDetail"),
    };
  }
  if (decision.status !== "unavailable") {
    const quote = findQuote(set, decision.quoteId, decision.token);
    if (quote && isCurrentQuote(quote, now)) return { ...describeDecision(decision, t), quote };
    return {
      title: t("decisions.estimateExpiredTitle"),
      detail: t("decisions.estimateExpiredDetail"),
    };
  }
  const quotable = candidates.filter((candidate) => candidate.status === "quotable");
  if (quotable.length && !quotable.some((candidate) => isCurrentCandidate(set, candidate, now))) {
    return {
      title: t("decisions.estimateExpiredTitle"),
      detail: t("decisions.offersExpiredDetail"),
    };
  }
  return describeDecision(decision, t);
}

function isCurrentCandidate(
  set: QuoteSet,
  candidate: Extract<IssuerEvaluation, { status: "quotable" }>,
  now: number,
) {
  const quote = findQuote(set, candidate.quoteId, candidate.token);
  return quote !== undefined && isCurrentQuote(quote, now);
}

function Fees({ title, costs }: { title: string; costs: QuoteFee[] }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  return (
    <div className={styles.fees}>
      <h3>{title}</h3>
      {costs.length === 0 ? (
        <p>{t("feesNotItemized")}</p>
      ) : (
        <dl className={styles.lines}>
          {costs.map((fee, index) => (
            <div key={index}>
              <dt>
                {feeName(fee.name, t)}
                <small>{feeStatus(fee.included, t)}</small>
              </dt>
              <dd className={styles.figure}>{quantity(fee.amount, locale)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function issuerField(
  token: "AAPLx" | "AAPLon",
  field: "instrument" | "dividendTreatment" | "restriction",
  t: BuyCopy,
) {
  switch (token) {
    case "AAPLx":
      switch (field) {
        case "instrument":
          return t("issuerProfiles.AAPLx.instrument");
        case "dividendTreatment":
          return t("issuerProfiles.AAPLx.dividendTreatment");
        case "restriction":
          return t("issuerProfiles.AAPLx.restriction");
        default: {
          const unreachable: never = field;
          return unreachable;
        }
      }
    case "AAPLon":
      switch (field) {
        case "instrument":
          return t("issuerProfiles.AAPLon.instrument");
        case "dividendTreatment":
          return t("issuerProfiles.AAPLon.dividendTreatment");
        case "restriction":
          return t("issuerProfiles.AAPLon.restriction");
        default: {
          const unreachable: never = field;
          return unreachable;
        }
      }
    default: {
      const unreachable: never = token;
      return unreachable;
    }
  }
}

function IssuerTerms({ set }: { set: QuoteSet }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const columns = quotedStock.buyTokens.map((token) => {
    const candidate = set.data.selection.candidates.find((entry) => entry.token === token);
    const quotable = candidate?.status === "quotable" ? candidate : undefined;
    return {
      token,
      profile: issuerProfiles[token],
      evaluation: quotable,
      quote: quotable ? findQuote(set, quotable.quoteId, token) : undefined,
    };
  });
  const terms = [
    { field: "instrument", label: t("instrument") },
    { field: "dividendTreatment", label: t("dividend") },
    { field: "restriction", label: t("terms") },
  ] as const;

  return (
    <section className={styles.panel} aria-labelledby="issuer-terms">
      <h2 id="issuer-terms">{t("termsTitle")}</h2>
      <table className={styles.issuerTerms}>
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">{t("infoKind")}</span>
            </th>
            {columns.map(({ token }) => (
              <th scope="col" key={token}>
                {token}
                <small>{tokenRegistry[token].issuer}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {terms.map(({ field, label }) => (
            <tr key={field}>
              <th scope="row">{label}</th>
              {columns.map(({ token }) => (
                <td key={token}>{issuerField(token, field, t)}</td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">{t("costBasis")}</th>
            {columns.map(({ token, evaluation, quote }) => (
              <td key={token}>
                {evaluation?.costPerShare ? (
                  <p>
                    {t("costPerShare", {
                      estimated: costPerShare(evaluation.costPerShare.estimated, locale),
                      minimum: costPerShare(evaluation.costPerShare.atMinimumReceived, locale),
                    })}
                  </p>
                ) : evaluation && evaluation.gaps.length ? (
                  <ul>
                    {evaluation.gaps.map((gap) => (
                      <li key={gap}>{gapLabel(gap, t)}</li>
                    ))}
                  </ul>
                ) : (
                  <p>{quote ? t("costNeedsPeers") : t("offerUnavailable")}</p>
                )}
                {quote && (
                  <details className={styles.resultFees}>
                    <summary>{t("offerFees", { token })}</summary>
                    <Fees title={t("routeFees")} costs={quote.feeCosts} />
                    <Fees title={t("networkFees")} costs={quote.gasCosts} />
                  </details>
                )}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">{t("documents")}</th>
            {columns.map(({ token, profile }) => (
              <td key={token}>
                <a href={profile.documentUrl} target="_blank" rel="noreferrer">
                  {t("documentLink", { token })}
                </a>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </section>
  );
}

export function BuyStockPage({ symbol }: { symbol: string }) {
  const session = useWalletSession();
  const sessionKey = session.status === "signed-in" ? session.userId : session.status;
  return (
    <BuyStockFlow key={sessionKey} symbol={symbol} canQuote={canPreviewStock(session.status)} />
  );
}

function BuyStockFlow({ symbol, canQuote }: { symbol: string; canQuote: boolean }) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();
  const [amount, setAmount] = useState("");
  const [showValidation, setShowValidation] = useState(false);
  const [step, setStep] = useState<Step>({ name: "detail" });
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState<QuoteProblem | null>(null);
  const [quoteNow, setQuoteNow] = useState(0);
  const request = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const parsed = readRupiah(amount, locale);
  const invalid = (showValidation || amount.length > 0) && parsed === null;
  const offer = step.name === "detail" ? step.offer : undefined;
  const activeSet =
    step.name === "compare" ? step.set : step.name === "review" ? step.review.set : offer;
  const offerSummary = offer ? summarizeOffer(offer, quoteNow, t) : null;
  const comparison = step.name === "compare" ? step : null;
  const comparisonSummary = comparison ? summarizeOffer(comparison.set, quoteNow, t) : null;
  const review = step.name === "review" ? step.review : null;
  const reviewCurrent = review !== null && isCurrentQuote(review.quote, quoteNow);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (!activeSet) return;
    const timers = activeSet.data.quotes.flatMap((quote) => {
      if (quote.status !== "quoted") return [];
      return [
        window.setTimeout(
          () => setQuoteNow(Date.now()),
          Math.max(0, Date.parse(quote.expiresAt) - Date.now() + 5),
        ),
      ];
    });
    const multichainExpiry = activeSet.data.multichain?.benchmark?.expiresAt;
    if (multichainExpiry) {
      timers.push(
        window.setTimeout(
          () => setQuoteNow(Date.now()),
          Math.max(0, Date.parse(multichainExpiry) - Date.now() + 5),
        ),
      );
    }
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [activeSet]);

  useEffect(() => {
    if (step.name !== "detail") heading.current?.focus();
  }, [step.name]);

  function cancelRequest() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
  }

  function editAmount(next: string) {
    cancelRequest();
    setApiError(null);
    setAmount(next);
    setStep({ name: "detail" });
  }

  function backToDetail() {
    cancelRequest();
    setApiError(null);
    setStep({ name: "detail" });
    window.requestAnimationFrame(() => input.current?.focus());
  }

  async function loadQuotes(nominal: string, destination: "detail" | "compare" = "detail") {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setApiError(null);
    try {
      const query = new URLSearchParams({ amountIdrx: nominal });
      const timeout = AbortSignal.timeout(12_000);
      const signal = AbortSignal.any([controller.signal, timeout]);
      const response = await fetch(`/api/quotes/${symbol}?${query}`, { signal, cache: "no-store" });
      if (!response.ok) {
        const problem = await response.json().catch(() => null);
        if (request.current !== controller || controller.signal.aborted) return;
        setApiError(
          problem?.code === "QUOTE_NOT_CONFIGURED"
            ? "QUOTE_NOT_CONFIGURED"
            : problem?.code === "INVALID_AMOUNT"
              ? "INVALID_AMOUNT"
              : response.status === 429
                ? "RATE_LIMITED"
                : "UPSTREAM_ERROR",
        );
        return;
      }
      const data: StockQuotesResponse = await response.json();
      if (request.current !== controller || controller.signal.aborted) return;
      const now = Date.now();
      setQuoteNow(now);
      const set = { amount: nominal, data };
      setStep(
        destination === "compare"
          ? { name: "compare", set, selected: summarizeOffer(set, now, t).quote ?? null }
          : { name: "detail", offer: set },
      );
    } catch (error) {
      if (request.current !== controller || controller.signal.aborted) return;
      setApiError(
        error instanceof DOMException && error.name === "TimeoutError" ? "TIMEOUT" : "LOAD_FAILED",
      );
    } finally {
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function submitAmount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowValidation(true);
    if (parsed) void loadQuotes(parsed);
    else input.current?.focus();
  }

  function validForReview(quote: QuotedToken, now: number) {
    setQuoteNow(now);
    return !request.current && isCurrentQuote(quote, now);
  }

  function reviewOffer(set: QuoteSet) {
    const now = Date.now();
    const quote = summarizeOffer(set, now, t).quote;
    if (quote && validForReview(quote, now)) setStep({ name: "review", review: { set, quote } });
    else setQuoteNow(now);
  }

  const errorText = apiError ? problemMessage(apiError, errors) : "";

  return (
    <div className={styles.main} aria-busy={busy}>
      {step.name === "detail" && (
        <div className={styles.detailGrid}>
          <header className={styles.assetHeading}>
            <Link
              href="/markets"
              className="mb-2 inline-block text-sm text-landing-muted hover:text-landing-accent"
            >
              {t("backToMarkets")}
            </Link>
            <Link
              href={`/markets/${findSupportedStock("AAPL")?.catalogId}`}
              className="ml-4 text-sm text-landing-muted hover:text-landing-accent"
            >
              {t("issuerCatalog")}
            </Link>
            <h1>{t("company")}</h1>
            <p>
              {t("productCount", {
                ticker: quotedStock.ticker,
                count: quotedStock.buyTokens.length,
              })}
            </p>
          </header>

          <div className={`${styles.assetPanels} ${styles.stockPanels}`}>
            <figure className="m-0 grid gap-3 border-b border-solid border-landing-border pb-5">
              <Image
                src="/app-ui/apple-chart.svg"
                alt=""
                width={820}
                height={260}
                className="block h-auto max-w-full"
                unoptimized
              />
              <figcaption className="text-xs text-landing-muted">{t("chartCaption")}</figcaption>
            </figure>
            <section
              className="grid gap-3 border-b border-solid border-landing-border pb-5"
              aria-labelledby="apple-terms"
            >
              <h2 id="apple-terms">{t("aboutTitle")}</h2>
              <p className="text-landing-muted">{t("aboutBody")}</p>
              <div className={styles.termsLinks}>
                {quotedStock.buyTokens.map((token) => (
                  <a
                    key={token}
                    href={issuerProfiles[token].documentUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {token} <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </section>
            <section className="grid gap-3" aria-labelledby="apple-market">
              <h2 id="apple-market">{t("summaryTitle")}</h2>
              <dl className="grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-landing-muted">{t("referenceStock")}</dt>
                  <dd>{t("referenceValue")}</dd>
                </div>
                <div>
                  <dt className="text-landing-muted">{t("evaluatedProducts")}</dt>
                  <dd>{t("evaluatedValue")}</dd>
                </div>
                <div>
                  <dt className="text-landing-muted">{t("restrictedForIndonesia")}</dt>
                  <dd>AAPLB</dd>
                </div>
              </dl>
            </section>
          </div>

          <div className={`${styles.assetPanels} ${styles.buyPanel}`}>
            {!canQuote && (
              <section className={`${styles.panel} ${styles.buy}`} aria-label={t("previewAccess")}>
                <TradingHeader />
                <SignInButton variant="default" shape="pill" className={styles.primary} />
              </section>
            )}
            {canQuote && (
              <form className={`${styles.panel} ${styles.buy}`} onSubmit={submitAmount} noValidate>
                <TradingHeader />
                <label htmlFor="apple-amount">{t("amountLabel")}</label>
                <div className={styles.amountField} data-invalid={invalid || undefined}>
                  <span aria-hidden="true">Rp</span>
                  <input
                    id="apple-amount"
                    ref={input}
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={15}
                    placeholder="0"
                    value={amount}
                    onChange={(event) => editAmount(event.target.value)}
                    onBlur={() => {
                      if (parsed) setAmount(formatAtomic(parsed, 0, locale));
                    }}
                    aria-invalid={invalid}
                    aria-describedby="amount-help"
                  />
                </div>
                <div className={styles.presets} role="group" aria-label={t("amountChoices")}>
                  {presets.map(({ value, label }) => (
                    <button
                      type="button"
                      key={value}
                      aria-label={rupiah(value, locale)}
                      aria-pressed={parsed === value}
                      onClick={() => editAmount(formatAtomic(value, 0, locale))}
                    >
                      {t(`presets.${label}`)}
                    </button>
                  ))}
                </div>
                {invalid && (
                  <p className={styles.error} role="alert">
                    {t("invalidAmount")}
                  </p>
                )}
                <p className={styles.amountHelp} id="amount-help">
                  {t("amountHelp")}
                </p>
                {errorText && (
                  <p className={styles.error} role="alert">
                    {errorText}
                  </p>
                )}
                <button
                  className={offer ? styles.secondary : styles.primary}
                  type="submit"
                  disabled={busy}
                >
                  {busy ? t("checkingOffers") : offer ? t("refreshEstimate") : t("viewEstimate")}
                </button>
                {busy && (
                  <span className="sr-only" role="status">
                    {t("requestingOffers")}
                  </span>
                )}
              </form>
            )}
            {offer && offerSummary && (
              <section
                className={`${styles.panel} ${styles.offer}`}
                aria-label={t("evaluationResult")}
                aria-live="polite"
              >
                <h2>{offerSummary.title}</h2>
                <p>{offerSummary.detail}</p>
                {offerSummary.quote && (
                  <dl className={styles.lines}>
                    <div>
                      <dt>{t("issuer")}</dt>
                      <dd>{tokenRegistry[offerSummary.quote.token].issuer}</dd>
                    </div>
                    <div>
                      <dt>{t("estimatedReceived")}</dt>
                      <dd className={styles.figure}>
                        {quantity(offerSummary.quote.output, locale)}
                      </dd>
                    </div>
                  </dl>
                )}
                {offerSummary.quote && (
                  <button
                    className={styles.primary}
                    type="button"
                    disabled={busy}
                    onClick={() => reviewOffer(offer)}
                  >
                    {t("reviewEstimate")}
                  </button>
                )}
                <button
                  className={offerSummary.quote ? styles.secondary : styles.primary}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setApiError(null);
                    setStep({ name: "compare", set: offer, selected: offerSummary.quote ?? null });
                  }}
                >
                  {t("compareIssuers")}
                </button>
              </section>
            )}
          </div>
        </div>
      )}

      {comparison && comparisonSummary && (
        <section className={styles.compare}>
          <button type="button" className={styles.back} onClick={backToDetail}>
            {t("editAmount")}
          </button>
          <h1 tabIndex={-1} ref={heading}>
            {t("compareTitle")}
          </h1>
          <p className={styles.intro}>{t("compareIntro")}</p>
          <div className={`${styles.panel} ${styles.comparisonPanel}`}>
            <div className={styles.quoteToolbar}>
              <div>
                <span>{t("amount")}</span>
                <strong>{rupiah(comparison.set.amount, locale)}</strong>
              </div>
              <button
                className={styles.secondary}
                type="button"
                onClick={() => void loadQuotes(comparison.set.amount, "compare")}
                disabled={busy}
              >
                {busy ? t("refreshing") : t("refreshEstimate")}
              </button>
            </div>
            <div className={styles.decision}>
              <strong>{comparisonSummary.title}</strong>
              <p>{comparisonSummary.detail}</p>
            </div>
            {errorText && (
              <p className={styles.error} role="alert">
                {errorText}
              </p>
            )}
            <div className={styles.tableWrap}>
              <table className={styles.quoteTable}>
                <thead>
                  <tr>
                    <th scope="col">{t("columnToken")}</th>
                    <th scope="col">{t("estimatedReceived")}</th>
                    <th scope="col">{t("columnMinimum")}</th>
                    <th scope="col">{t("columnAvailability")}</th>
                    <th scope="col">
                      <span className="sr-only">{t("chooseToken")}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.set.data.selection.candidates.map((candidate) => {
                    const quote =
                      candidate.status === "quotable"
                        ? findQuote(comparison.set, candidate.quoteId, candidate.token)
                        : undefined;
                    const current = quote && isCurrentQuote(quote, quoteNow);
                    const selectedHere = quote && comparison.selected?.token === quote.token;
                    return (
                      <tr key={candidate.token} data-selected={selectedHere || undefined}>
                        <th scope="row">
                          <strong>{candidate.token}</strong>
                          <small>{tokenRegistry[candidate.token].issuer}</small>
                        </th>
                        {quote && candidate.status === "quotable" ? (
                          <>
                            <td className={styles.numeric} data-label={t("estimatedReceived")}>
                              {quantity(quote.output, locale)}
                            </td>
                            <td className={styles.numeric} data-label={t("columnMinimum")}>
                              {minimum(quote, locale)}
                            </td>
                            <td>
                              <span className={current ? styles.available : styles.expired}>
                                {current
                                  ? t("validUntil", { time: formatTime(quote.expiresAt, locale) })
                                  : t("estimateExpired")}
                              </span>
                              <small>
                                {t("receiveBuffer", {
                                  percent: formatAtomic(
                                    String(candidate.receiveBufferBps),
                                    2,
                                    locale,
                                  ),
                                })}
                              </small>
                            </td>
                            <td>
                              <button
                                className={styles.secondary}
                                type="button"
                                disabled={!current || busy}
                                aria-pressed={selectedHere}
                                aria-label={t("selectToken", { token: quote.token })}
                                onClick={() => {
                                  if (validForReview(quote, Date.now()))
                                    setStep({ ...comparison, selected: quote });
                                }}
                              >
                                {selectedHere ? t("selected") : t("select")}
                              </button>
                            </td>
                          </>
                        ) : (
                          <td className={styles.unavailable} colSpan={4}>
                            {candidate.status === "excluded"
                              ? explainExclusion(candidate.reason, t, errors)
                              : t("estimateUnavailable")}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className={styles.quoteFooter}>
              <p>{t("compareFootnote")}</p>
              <button
                className={styles.primary}
                type="button"
                disabled={
                  !comparison.selected || !isCurrentQuote(comparison.selected, quoteNow) || busy
                }
                onClick={() => {
                  if (comparison.selected && validForReview(comparison.selected, Date.now())) {
                    setStep({
                      name: "review",
                      review: { set: comparison.set, quote: comparison.selected },
                    });
                  }
                }}
              >
                {t("reviewEstimate")}
              </button>
            </div>
          </div>
          {comparison.set.data.multichain && (
            <MultichainQuotes preview={comparison.set.data.multichain} now={quoteNow} />
          )}
          <IssuerTerms set={comparison.set} />
          <IssuerAnalysis
            key={
              comparison.set.data.quotes
                .map((quote) => (quote.status === "quoted" ? quote.quoteId : quote.token))
                .join(":") + (comparison.set.data.multichain?.benchmark?.fetchedAt ?? "")
            }
            amount={comparison.set.amount}
          />
        </section>
      )}

      {review && (
        <section className={`${styles.panel} ${styles.dialog}`}>
          <button
            type="button"
            className={styles.back}
            disabled={busy}
            onClick={() => setStep({ name: "compare", set: review.set, selected: review.quote })}
          >
            {t("backToTokens")}
          </button>
          <h1 tabIndex={-1} ref={heading}>
            {t("reviewTitle")}
          </h1>
          <p>{t("reviewIntro")}</p>
          <dl className={styles.lines}>
            <div>
              <dt>{t("rupiahAmount")}</dt>
              <dd className={styles.figure}>{rupiah(review.set.amount, locale)}</dd>
            </div>
            <div>
              <dt>{t("token")}</dt>
              <dd>{review.quote.token}</dd>
            </div>
            <div>
              <dt>{t("issuer")}</dt>
              <dd>{tokenRegistry[review.quote.token].issuer}</dd>
            </div>
            <div>
              <dt>{t("instrument")}</dt>
              <dd>{issuerField(review.quote.token, "instrument", t)}</dd>
            </div>
            <div>
              <dt>{t("estimatedReceived")}</dt>
              <dd className={styles.figure}>
                <strong>{quantity(review.quote.output, locale)}</strong>
              </dd>
            </div>
            <div>
              <dt>{t("minimumReceived")}</dt>
              <dd className={styles.figure}>{minimum(review.quote, locale)}</dd>
            </div>
            <div>
              <dt>{t("estimateStatus")}</dt>
              <dd className={reviewCurrent ? styles.available : styles.expired}>
                {reviewCurrent
                  ? t("validUntil", { time: formatTime(review.quote.expiresAt, locale) })
                  : t("expired")}
              </dd>
            </div>
          </dl>
          <Fees title={t("routeFees")} costs={review.quote.feeCosts} />
          <Fees title={t("networkFees")} costs={review.quote.gasCosts} />
          <div className={styles.fees}>
            <h3>{t("riskTitle")}</h3>
            <p>{reviewRisk(review.quote.token, t)}</p>
            <a
              href={issuerProfiles[review.quote.token].documentUrl}
              target="_blank"
              rel="noreferrer"
            >
              {t("issuerDocument")}
            </a>
          </div>
          <details className={styles.resultFees}>
            <summary>{t("sourceDetails")}</summary>
            <p>
              {t("routeDetail", {
                route: review.quote.router
                  ? t("routeVia", { router: review.quote.router })
                  : t("routeDirect"),
                input: quantity(review.set.data.input, locale),
              })}
            </p>
          </details>
          <p className={styles.orderNote}>{t("orderNote")}</p>
          {!reviewCurrent && (
            <p className={styles.error} role="alert">
              {t("expiredContinue")}
            </p>
          )}
          {errorText && (
            <p className={styles.error} role="alert">
              {errorText}
            </p>
          )}
          <button
            className={styles.primary}
            type="button"
            disabled={busy}
            onClick={() => {
              if (!reviewCurrent) void loadQuotes(review.set.amount);
              else if (validForReview(review.quote, Date.now()))
                setStep({ name: "result", review });
            }}
          >
            {busy ? t("refreshing") : reviewCurrent ? t("finishPreview") : t("refreshEstimate")}
          </button>
        </section>
      )}

      {step.name === "result" && (
        <section className={`${styles.panel} ${styles.dialog} ${styles.result}`}>
          <span className={styles.check} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="m6 12 4 4 8-8"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <h1 tabIndex={-1} ref={heading}>
            {t("previewDone")}
          </h1>
          <p>{t("previewSummary")}</p>
          <dl className={styles.lines}>
            <div>
              <dt>{t("rupiahAmount")}</dt>
              <dd className={styles.figure}>{rupiah(step.review.set.amount, locale)}</dd>
            </div>
            <div>
              <dt>{t("issuer")}</dt>
              <dd>{tokenRegistry[step.review.quote.token].issuer}</dd>
            </div>
            <div>
              <dt>{t("estimatedReceived")}</dt>
              <dd className={styles.figure}>{quantity(step.review.quote.output, locale)}</dd>
            </div>
            <div>
              <dt>{t("minimumReceived")}</dt>
              <dd className={styles.figure}>{minimum(step.review.quote, locale)}</dd>
            </div>
            <div>
              <dt>{t("estimateTime")}</dt>
              <dd>
                {t("timeWithZone", { time: formatTime(step.review.quote.fetchedAt, locale) })}
              </dd>
            </div>
          </dl>
          <details className={styles.resultFees}>
            <summary>{t("feeDetails")}</summary>
            <Fees title={t("routeFees")} costs={step.review.quote.feeCosts} />
            <Fees title={t("networkFees")} costs={step.review.quote.gasCosts} />
          </details>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link className={`${styles.primary} inline-flex items-center`} href="/home">
              {t("backToHome")}
            </Link>
            <button className={styles.secondary} type="button" onClick={backToDetail}>
              {t("backToApple")}
            </button>
            <Link href="/demo-devnet" className="self-center text-sm text-landing-accent">
              {t("tryDevnet")}
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function TradingHeader() {
  const t = useTranslations("buyStock");
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-solid border-landing-border pb-3">
      <h2 className="text-landing-accent">{t("buyApple")}</h2>
      <span className="text-xs text-landing-muted">{t("sellUnavailable")}</span>
    </header>
  );
}
