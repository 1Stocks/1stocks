import { PayoutAccounts } from "@/features/settings/components/payout-accounts";
import { SettingsGate } from "@/features/settings/components/settings-gate";

export function PayoutAccountsPage() {
  return (
    <SettingsGate>
      <PayoutAccounts />
    </SettingsGate>
  );
}
