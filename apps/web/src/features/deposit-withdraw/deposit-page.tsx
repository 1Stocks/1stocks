import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import { mockTradingEnabled } from "@/server/mock-trading/session";
import { FundingPage } from "@/features/deposit-withdraw/components/funding-placeholder";
import { MockDeposit } from "./components/mock-deposit";

export function DepositPage({ initialAmount }: { initialAmount: number }) {
  if (mockDevnetEnabled()) return <MockDeposit mode="devnet" initialAmount={initialAmount} />;
  if (mockTradingEnabled()) return <MockDeposit mode="ledger" initialAmount={initialAmount} />;
  return <FundingPage />;
}
