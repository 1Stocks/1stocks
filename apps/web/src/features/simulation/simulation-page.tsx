"use client";

import { useSyncExternalStore, type ComponentType } from "react";
import { AccountOverview } from "./components/account-overview";
import { Earn } from "./components/earn";
import { Deposit, Payment, Withdraw } from "./components/funding";
import { History } from "./components/history";
import { Information } from "./components/information";
import { Compare, Markets } from "./components/market-screens";
import { Onboarding } from "./components/onboarding";
import { ScenarioPicker } from "./components/scenario-picker";
import { Export, Settings } from "./components/settings";
import { SimulationShell } from "./components/simulation-shell";
import { SimulatedOrder, StockTrading } from "./components/stock-trading";
import type { Destination, ScreenProps, Simulation } from "./model/simulation-types";
import { useSimulation } from "./use-simulation";
import styles from "./simulation.module.css";

const onboarding = new Set<Destination>([
  "welcome",
  "geo",
  "setup",
  "kyc",
  "profile",
  "uscheck",
  "disclaimer",
]);
const views: Record<Destination, ComponentType<ScreenProps>> = {
  welcome: Onboarding,
  geo: Onboarding,
  setup: Onboarding,
  kyc: Onboarding,
  profile: Onboarding,
  uscheck: Onboarding,
  disclaimer: Onboarding,
  home: AccountOverview,
  markets: Markets,
  stock: StockTrading,
  compare: Compare,
  deposit: Deposit,
  pay: Payment,
  withdraw: Withdraw,
  portfolio: AccountOverview,
  earn: Earn,
  history: History,
  settings: Settings,
  export: Export,
  legal: Information,
  help: Information,
  review: SimulatedOrder,
  success: SimulatedOrder,
};

// The server can paint the initial state before its simulated actions are available.
const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function SimulationPage({ initial }: { initial: Simulation }) {
  const hydrated = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);
  const flow = useSimulation(initial);
  const { screen, scenario } = flow;
  const View = views[screen];
  const pickerScreen = screen === "review" || screen === "success" ? "stock" : screen;
  const isOnboarding = onboarding.has(screen);
  const anonymousInfo = (screen === "help" || screen === "legal") && !flow.account.user;
  const screenContent = <View key={`${screen}:${scenario ?? "flow"}`} {...flow} />;
  return (
    <div
      className={styles.surface}
      data-scenario={scenario}
      data-simulation-ready={hydrated}
      inert={!hydrated}
    >
      <ScenarioPicker
        screen={pickerScreen}
        scenario={scenario}
        activeSymbol={flow.ui.sym}
        select={flow.selectScenario}
        reset={flow.reset}
      />
      {isOnboarding || anonymousInfo ? (
        <main data-screen={screen} className="mx-auto max-w-[1550px] px-4 py-6 sm:px-6">
          {screenContent}
        </main>
      ) : (
        <SimulationShell {...flow}>{screenContent}</SimulationShell>
      )}
    </div>
  );
}
