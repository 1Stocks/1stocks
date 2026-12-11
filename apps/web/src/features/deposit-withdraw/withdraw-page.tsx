import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";
import { FundingPage } from "@/features/deposit-withdraw/components/funding-placeholder";

export function WithdrawPage() {
  return <FundingPage mockDevnet={mockDevnetEnabled()} withdrawal />;
}
