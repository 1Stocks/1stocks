import type { TradingQuotes } from "@/types/quote.types";
import type { QuotedToken } from "./quote-display";

export type BuyStockOfferKey =
  | "decisions.recommendedTitle"
  | "decisions.recommendedDetail"
  | "decisions.highestProceeds"
  | "decisions.onlyTitle"
  | "decisions.onlyDetail"
  | "decisions.noRoutesTitle"
  | "decisions.noRoutesDetail"
  | "decisions.missingDataTitle"
  | "decisions.missingDataDetail"
  | "decisions.incomparableTitle"
  | "decisions.incomparableDetail"
  | "decisions.tieTitle"
  | "decisions.tieDetail"
  | "decisions.overlapTitle"
  | "decisions.overlapDetail"
  | "decisions.comparisonExpiredTitle"
  | "decisions.comparisonExpiredDetail"
  | "decisions.estimateExpiredTitle"
  | "decisions.estimateExpiredDetail"
  | "decisions.offersExpiredDetail"
  | "exclusions.unsupportedSolana"
  | "exclusions.jurisdiction"
  | "exclusions.product"
  | "exclusions.expired"
  | "feeNames.lifi"
  | "feeNames.rent"
  | "feeNames.send"
  | "gaps.eligibility"
  | "gaps.exposure"
  | "gaps.cost"
  | "gaps.budget"
  | "gaps.priceImpact";

export type ErrorOfferKey =
  | "devnetOrderPending"
  | "devnetOrderAlreadySettled"
  | "devnetSignatureRequired"
  | "devnetOrderFailed"
  | "sellPositionLimit"
  | "sellTooSmall"
  | "sellReserveLow"
  | "devnetQuoteUnavailable"
  | "quote.noRoute"
  | "quote.timeout"
  | "quote.rateLimited"
  | "quote.upstream"
  | "quote.busy"
  | "quoteNotConfigured"
  | "mockSideNotSupported"
  | "selectedQuoteUnavailable"
  | "mockBalanceInsufficient"
  | "invalidAmount"
  | "quoteLoadFailed";

export type OfferMessage =
  | { namespace: "buyStock"; key: BuyStockOfferKey; values?: Record<string, string | number> }
  | { namespace: "errors"; key: ErrorOfferKey; values?: Record<string, string | number> };

export type OfferSummary = {
  title: OfferMessage;
  detail: OfferMessage;
  quote?: QuotedToken;
};

export type QuoteSet = {
  amount: string;
  side: "buy" | "sell";
  data: TradingQuotes;
};
export type Review = { set: QuoteSet; quote: QuotedToken; refreshed?: true };

export type Step =
  | { name: "detail"; offer?: QuoteSet }
  | { name: "compare"; set: QuoteSet; selected: QuotedToken | null }
  | { name: "review"; review: Review }
  | { name: "result"; review: Review };

export type { QuoteProblem } from "@/types/quote.types";

export type QuoteDestination = "detail" | "compare" | "review";
