import type { EarnMode } from "./earn-ledger";

export type EarnReview = {
  id: string;
  scope: string;
  symbol: string;
  mode: EarnMode;
  units: number;
  phase: "review" | "processing" | "done" | "error";
  autoInvest: boolean;
};

export type EarnView = { symbol?: string; mode: EarnMode; review?: EarnReview };

type EarnAction =
  | { type: "select"; symbol: string; hasPosition: boolean }
  | { type: "mode"; mode: EarnMode }
  | { type: "review"; review: EarnReview }
  | { type: "phase"; scope: string; phase: EarnReview["phase"]; autoInvest: boolean }
  | { type: "close" };

export function earnReducer(state: EarnView, action: EarnAction): EarnView {
  switch (action.type) {
    case "select":
      return {
        symbol: action.symbol,
        mode: action.hasPosition ? state.mode : "save",
      };
    case "mode":
      return { ...state, mode: action.mode };
    case "review":
      return { ...state, symbol: action.review.symbol, review: action.review };
    case "phase":
      return state.review?.scope === action.scope
        ? {
            ...state,
            review: { ...state.review, phase: action.phase, autoInvest: action.autoInvest },
          }
        : state;
    case "close":
      return { ...state, review: undefined };
  }
}
