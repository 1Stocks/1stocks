import type { IssuerComparisonGap, QuoteErrorCode } from "@1stocks/shared";
import type { TradingIssuerEvaluation, TradingSelection } from "@/types/quote.types";
import type {
  BuyStockOfferKey,
  ErrorOfferKey,
  OfferMessage,
  OfferSummary,
  QuoteProblem,
  QuoteSet,
} from "./buy-types";
import { isCurrentQuote, type QuotedToken } from "./quote-display";

export const presets = [
  { value: "100000", label: "hundredThousand" },
  { value: "500000", label: "fiveHundredThousand" },
  { value: "1000000", label: "oneMillion" },
  { value: "5000000", label: "fiveMillion" },
] as const;

export type PresetLabel = (typeof presets)[number]["label"];

function buy(key: BuyStockOfferKey): OfferMessage {
  return { namespace: "buyStock", key };
}

function errorMessage(key: ErrorOfferKey): OfferMessage {
  return { namespace: "errors", key };
}

export function quoteErrorMessage(code: QuoteErrorCode): OfferMessage {
  switch (code) {
    case "NO_ROUTE":
      return errorMessage("quote.noRoute");
    case "TIMEOUT":
      return errorMessage("quote.timeout");
    case "RATE_LIMITED":
      return errorMessage("quote.rateLimited");
    case "UPSTREAM_ERROR":
      return errorMessage("quote.upstream");
    case "BUSY":
      return errorMessage("quote.busy");
    default: {
      const unreachable: never = code;
      return unreachable;
    }
  }
}

export function requestErrorMessage(problem: QuoteProblem): OfferMessage {
  switch (problem) {
    case "NO_ROUTE":
      return quoteErrorMessage(problem);
    case "SELL_POSITION_LIMIT":
      return errorMessage("sellPositionLimit");
    case "SELL_TOO_SMALL":
      return errorMessage("sellTooSmall");
    case "SELL_RESERVE_LOW":
      return errorMessage("sellReserveLow");
    case "RPC_UNAVAILABLE":
      return errorMessage("devnetQuoteUnavailable");
    case "ORDER_PENDING":
      return errorMessage("devnetOrderPending");
    case "ORDER_ALREADY_SETTLED":
      return errorMessage("devnetOrderAlreadySettled");
    case "DEVNET_SIGNATURE_REQUIRED":
      return errorMessage("devnetSignatureRequired");
    case "DEVNET_ORDER_FAILED":
      return errorMessage("devnetOrderFailed");
    case "QUOTE_NOT_CONFIGURED":
      return errorMessage("quoteNotConfigured");
    case "SIDE_NOT_SUPPORTED":
      return errorMessage("mockSideNotSupported");
    case "SELECTED_QUOTE_UNAVAILABLE":
      return errorMessage("selectedQuoteUnavailable");
    case "INSUFFICIENT_BALANCE":
      return errorMessage("mockBalanceInsufficient");
    case "INVALID_AMOUNT":
      return errorMessage("invalidAmount");
    case "RATE_LIMITED":
      return errorMessage("quote.rateLimited");
    case "UPSTREAM_ERROR":
      return errorMessage("quote.upstream");
    case "TIMEOUT":
      return errorMessage("quote.timeout");
    case "LOAD_FAILED":
      return errorMessage("quoteLoadFailed");
    default: {
      const unreachable: never = problem;
      return unreachable;
    }
  }
}

export function feeName(name: string): OfferMessage | { literal: string } {
  switch (name) {
    case "LIFI Fixed Fee":
      return buy("feeNames.lifi");
    case "Rent Exemption Deposit":
      return buy("feeNames.rent");
    case "SEND":
      return buy("feeNames.send");
    default:
      return { literal: name };
  }
}

export function gapMessage(gap: IssuerComparisonGap): OfferMessage {
  switch (gap) {
    case "ELIGIBILITY_UNVERIFIED":
      return buy("gaps.eligibility");
    case "EXPOSURE_UNVERIFIED":
      return buy("gaps.exposure");
    case "COST_INCOMPLETE":
      return buy("gaps.cost");
    case "BUDGET_EXCEEDED":
      return buy("gaps.budget");
    case "PRICE_IMPACT_EXCEEDED":
      return buy("gaps.priceImpact");
    default: {
      const unreachable: never = gap;
      return unreachable;
    }
  }
}

function unavailableDecision(
  reason: Extract<TradingSelection["decision"], { status: "unavailable" }>["reason"],
): Pick<OfferSummary, "title" | "detail"> {
  switch (reason) {
    case "NO_FRESH_ROUTES":
      return { title: buy("decisions.noRoutesTitle"), detail: buy("decisions.noRoutesDetail") };
    case "MISSING_COMPARISON_DATA":
      return {
        title: buy("decisions.missingDataTitle"),
        detail: buy("decisions.missingDataDetail"),
      };
    case "INCOMPARABLE_PRODUCTS":
      return {
        title: buy("decisions.incomparableTitle"),
        detail: buy("decisions.incomparableDetail"),
      };
    case "COST_TIE":
      return { title: buy("decisions.tieTitle"), detail: buy("decisions.tieDetail") };
    case "COST_RANGES_OVERLAP":
      return { title: buy("decisions.overlapTitle"), detail: buy("decisions.overlapDetail") };
    default: {
      const unreachable: never = reason;
      return unreachable;
    }
  }
}

export function describeDecision(
  decision: TradingSelection["decision"],
): Pick<OfferSummary, "title" | "detail"> {
  switch (decision.status) {
    case "recommended":
      return {
        title: buy("decisions.recommendedTitle"),
        detail: buy(
          decision.reason === "HIGHEST_PROCEEDS"
            ? "decisions.highestProceeds"
            : "decisions.recommendedDetail",
        ),
      };
    case "only_quotable":
      return { title: buy("decisions.onlyTitle"), detail: buy("decisions.onlyDetail") };
    case "unavailable":
      return unavailableDecision(decision.reason);
    default: {
      const unreachable: never = decision;
      return unreachable;
    }
  }
}

export function explainExclusion(
  reason: Extract<TradingIssuerEvaluation, { status: "excluded" }>["reason"],
): OfferMessage {
  switch (reason) {
    case "UNSUPPORTED_SOLANA":
      return buy("exclusions.unsupportedSolana");
    case "JURISDICTION_RESTRICTED":
      return buy("exclusions.jurisdiction");
    case "PRODUCT_RESTRICTED":
      return buy("exclusions.product");
    case "QUOTE_EXPIRED":
      return buy("exclusions.expired");
    case "NO_ROUTE":
    case "TIMEOUT":
    case "RATE_LIMITED":
    case "UPSTREAM_ERROR":
    case "BUSY":
      return quoteErrorMessage(reason);
    default: {
      const unreachable: never = reason;
      return unreachable;
    }
  }
}

export function findQuote(set: QuoteSet, quoteId: string, token: QuotedToken["token"]) {
  return set.data.quotes.find(
    (quote): quote is QuotedToken =>
      quote.status === "quoted" && quote.token === token && quote.quoteId === quoteId,
  );
}

export function findCurrentOffer(set: QuoteSet, token: QuotedToken["token"], now: number) {
  const candidate = set.data.selection.candidates.find((entry) => entry.token === token);
  if (candidate?.status !== "quotable") return undefined;
  const quote = findQuote(set, candidate.quoteId, token);
  return quote && isCurrentQuote(quote, now) ? quote : undefined;
}

export function isCurrentCandidate(
  set: QuoteSet,
  candidate: Extract<TradingIssuerEvaluation, { status: "quotable" }>,
  now: number,
) {
  const quote = findQuote(set, candidate.quoteId, candidate.token);
  return quote !== undefined && isCurrentQuote(quote, now);
}

function quotableCandidatesAreCurrent(set: QuoteSet, now: number) {
  for (const candidate of set.data.selection.candidates) {
    if (candidate.status === "excluded") continue;
    if (!isCurrentCandidate(set, candidate, now)) return false;
  }
  return true;
}

export function summarizeOffer(set: QuoteSet, now: number): OfferSummary {
  const { decision, candidates } = set.data.selection;
  if (decision.status === "recommended" && !quotableCandidatesAreCurrent(set, now)) {
    return {
      title: buy("decisions.comparisonExpiredTitle"),
      detail: buy("decisions.comparisonExpiredDetail"),
    };
  }
  if (decision.status !== "unavailable") {
    const quote = findQuote(set, decision.quoteId, decision.token);
    if (quote && isCurrentQuote(quote, now)) return { ...describeDecision(decision), quote };
    return {
      title: buy("decisions.estimateExpiredTitle"),
      detail: buy("decisions.estimateExpiredDetail"),
    };
  }
  const quotable = candidates.filter((candidate) => candidate.status === "quotable");
  if (
    quotable.length > 0 &&
    !quotable.some((candidate) => isCurrentCandidate(set, candidate, now))
  ) {
    return {
      title: buy("decisions.estimateExpiredTitle"),
      detail: buy("decisions.offersExpiredDetail"),
    };
  }
  return describeDecision(decision);
}
