import { SecurityPanel } from "@/features/settings/components/security-panel";
import { SettingsGate } from "@/features/settings/components/settings-gate";

export function SecuritySettingsPage() {
  return (
    <SettingsGate>
      <SecurityPanel />
    </SettingsGate>
  );
}
