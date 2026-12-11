import { scenarioAccounts } from "./scenario-accounts";
import scenarios from "./scenarios.json";
import type { Account, Screen, ScreenState, Simulation, Transaction } from "./simulation-types";

export const screens = Object.keys(scenarios) as Screen[];
export const scenarioManifest = scenarios;

export function isScreen(value: string): value is Screen {
  return Object.hasOwn(scenarios, value);
}

export function scenarioState(screen: Screen, index: number): Simulation | undefined {
  const fixture = scenarios[screen].states[index];
  if (!fixture) return;
  return {
    screen,
    ui: fixture.ui as ScreenState,
    account: scenarioAccounts[fixture.account],
    scenario: index,
  };
}

export function initialSimulation(screen: Screen): Simulation {
  const { account, ui } = scenarioState(screen, 0)!;
  return { screen, ui, account };
}

export function nextTransaction(account: Account, fields: Omit<Transaction, "id">): Transaction {
  const serial = Math.max(1000, ...account.txs.map(({ id }) => Number(id.slice(2))));
  return { ...fields, id: `TX${serial + 1}` };
}
