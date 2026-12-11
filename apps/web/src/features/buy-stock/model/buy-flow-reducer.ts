import type { QuoteDestination, QuoteSet, Review, Step } from "./buy-types";
import { findCurrentOffer, summarizeOffer } from "./offer-logic";
import { isCurrentQuote, type QuotedToken } from "./quote-display";

export type BuyFlowAction =
  | {
      type: "quotesLoaded";
      set: QuoteSet;
      destination: Exclude<QuoteDestination, "review">;
      now: number;
    }
  | { type: "reviewRefreshed"; review: Review; now: number }
  | { type: "openCompare"; now: number }
  | { type: "selectQuote"; quoteId: string; now: number }
  | { type: "openReview"; now: number }
  | { type: "confirm"; now: number }
  | { type: "backToDetail" }
  | { type: "editAmount" }
  | { type: "backToCompare" };

function quoteById(set: QuoteSet, quoteId: string) {
  return set.data.quotes.find(
    (quote): quote is QuotedToken => quote.status === "quoted" && quote.quoteId === quoteId,
  );
}

function compareStep(set: QuoteSet, now: number): Step {
  return {
    name: "compare",
    set,
    selected: summarizeOffer(set, now).quote ?? null,
  };
}

export function buyFlowReducer(state: Step, action: BuyFlowAction): Step {
  switch (action.type) {
    case "quotesLoaded":
      switch (action.destination) {
        case "compare":
          if (state.name === "compare" && state.selected) {
            const token = state.selected.token;
            const selected = findCurrentOffer(action.set, token, action.now);
            return { name: "compare", set: action.set, selected: selected ?? null };
          }
          if (state.name === "compare") return { name: "compare", set: action.set, selected: null };
          return compareStep(action.set, action.now);
        case "detail":
          return { name: "detail", offer: action.set };
        default: {
          const unreachable: never = action.destination;
          return unreachable;
        }
      }
    case "reviewRefreshed":
      if (
        state.name !== "review" ||
        state.review.quote.token !== action.review.quote.token ||
        state.review.set.side !== action.review.set.side ||
        state.review.set.data.cluster !== action.review.set.data.cluster ||
        state.review.set.amount !== action.review.set.amount ||
        findCurrentOffer(action.review.set, action.review.quote.token, action.now)?.quoteId !==
          action.review.quote.quoteId
      ) {
        return state;
      }
      return { name: "review", review: action.review };
    case "openCompare":
      if (state.name !== "detail" || !state.offer) return state;
      return compareStep(state.offer, action.now);
    case "selectQuote": {
      if (state.name !== "compare") return state;
      const quote = quoteById(state.set, action.quoteId);
      if (!quote || findCurrentOffer(state.set, quote.token, action.now)?.quoteId !== quote.quoteId)
        return state;
      return { ...state, selected: quote };
    }
    case "openReview": {
      if (state.name === "detail" && state.offer) {
        const quote = summarizeOffer(state.offer, action.now).quote;
        if (!quote || !isCurrentQuote(quote, action.now)) return state;
        return { name: "review", review: { set: state.offer, quote } };
      }
      if (
        state.name === "compare" &&
        state.selected &&
        isCurrentQuote(state.selected, action.now)
      ) {
        return { name: "review", review: { set: state.set, quote: state.selected } };
      }
      return state;
    }
    case "confirm":
      if (state.name !== "review" || !isCurrentQuote(state.review.quote, action.now)) return state;
      return { name: "result", review: state.review };
    case "backToDetail":
    case "editAmount":
      return state.name === "detail" && state.offer === undefined ? state : { name: "detail" };
    case "backToCompare":
      if (state.name !== "review") return state;
      return { name: "compare", set: state.review.set, selected: state.review.quote };
    default: {
      const unreachable: never = action;
      return unreachable;
    }
  }
}
