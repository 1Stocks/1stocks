import type { Screen } from "./simulation-types";

export const scenarioRoutes = {
  welcome: "/onboarding",
  geo: "/onboarding/location",
  setup: "/onboarding/setup",
  kyc: "/onboarding/identity",
  profile: "/onboarding/profile",
  uscheck: "/onboarding/us-status",
  disclaimer: "/onboarding/risks",
  home: "/home",
  markets: "/markets",
  stock: "/stocks/aapl",
  compare: "/stocks/aapl/why",
  deposit: "/deposit",
  pay: "/deposit/instructions",
  withdraw: "/withdraw",
  portfolio: "/portfolio",
  earn: "/earn",
  history: "/history",
  settings: "/settings",
  export: "/settings/export-key",
  legal: "/disclaimer",
  help: "/help",
} as const satisfies Record<Screen, string>;

export function appPathForScenario(screen: Screen, symbol?: string) {
  return screen === "stock" && symbol
    ? `/stocks/${encodeURIComponent(symbol.toLowerCase())}`
    : scenarioRoutes[screen];
}

export function scenarioHref(screen: Screen, state: number, symbol?: string) {
  return `${appPathForScenario(screen, symbol)}?state=${state}`;
}
