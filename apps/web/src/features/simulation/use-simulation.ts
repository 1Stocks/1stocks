"use client";

import { useReducer } from "react";
import { initialSimulation, scenarioState } from "./model/scenario-model";
import type {
  Account,
  Destination,
  Screen,
  ScreenState,
  Simulation,
} from "./model/simulation-types";

type Action =
  | { type: "reset" }
  | { type: "scenario"; screen: Screen; index: number }
  | { type: "go"; screen: Destination; ui: ScreenState; account?: Partial<Account> }
  | { type: "update"; ui: ScreenState };

function reduce(state: Simulation, action: Action): Simulation {
  switch (action.type) {
    case "reset":
      return initialSimulation("welcome");
    case "scenario":
      return scenarioState(action.screen, action.index) ?? state;
    case "go":
      return {
        screen: action.screen,
        ui: action.ui,
        account: action.account ? { ...state.account, ...action.account } : state.account,
      };
    case "update":
      return { ...state, ui: { ...state.ui, ...action.ui } };
  }
}

export function useSimulation(
  initial: Simulation,
  demo?: { account: Account; save: (changes: Partial<Account>) => boolean },
) {
  const [state, dispatch] = useReducer(reduce, initial);
  return {
    ...state,
    account: demo?.account ?? state.account,
    go(screen: Destination, ui: ScreenState = {}, account?: Partial<Account>) {
      if (account && demo && !demo.save(account)) return;
      const next = screen === "review" ? { ...ui, quoteAt: Date.now() } : ui;
      dispatch({ type: "go", screen, ui: next, account: demo ? undefined : account });
    },
    update(ui: ScreenState) {
      dispatch({ type: "update", ui });
    },
    reset() {
      dispatch({ type: "reset" });
    },
    selectScenario(screen: Screen, index: number) {
      dispatch({ type: "scenario", screen, index });
    },
  };
}
