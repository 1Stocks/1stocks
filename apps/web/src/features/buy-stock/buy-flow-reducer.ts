import type { QuoteDestination, QuoteSet, Step } from "./buy-types";
import { summarizeOffer } from "./offer-logic";
import { isCurrentQuote, type QuotedToken } from "./quote-display";

export type BuyFlowAction =
  | { type: "quotesLoaded"; set: QuoteSet; destination: QuoteDestination; now: number }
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
          return compareStep(action.set, action.now);
        case "detail":
          return { name: "detail", offer: action.set };
        default: {
          const unreachable: never = action.destination;
          return unreachable;
        }
      }
    case "openCompare":
      if (state.name !== "detail" || !state.offer) return state;
      return compareStep(state.offer, action.now);
    case "selectQuote": {
      if (state.name !== "compare") return state;
      const quote = quoteById(state.set, action.quoteId);
      if (!quote || !isCurrentQuote(quote, action.now)) return state;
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
