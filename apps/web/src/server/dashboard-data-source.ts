import "server-only";
import { mockDevnetEnabled } from "./mock-trading/devnet-config";
import { mockTradingEnabled } from "./mock-trading/session";

export function dashboardDataSource() {
  if (mockDevnetEnabled()) return "mock-devnet";
  if (mockTradingEnabled()) return "ledger";
  return "preview";
}
