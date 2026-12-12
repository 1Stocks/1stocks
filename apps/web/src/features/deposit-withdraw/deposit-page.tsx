import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import { mockTradingEnabled } from "@/server/mock-trading/session";
import { FundingPage } from "@/features/deposit-withdraw/components/funding-placeholder";
import { DepositForm } from "./components/deposit-form";

export function DepositPage({ initialAmount }: { initialAmount: number }) {
  if (mockDevnetEnabled()) return <DepositForm mode="devnet" initialAmount={initialAmount} />;
  if (mockTradingEnabled()) return <DepositForm mode="ledger" initialAmount={initialAmount} />;
  return <FundingPage />;
}
