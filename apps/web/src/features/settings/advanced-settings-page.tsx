import { AdvancedSettings } from "@/features/settings/components/advanced-settings";
import { SettingsGate } from "@/features/settings/components/settings-gate";

export function AdvancedSettingsPage() {
  return (
    <SettingsGate>
      <AdvancedSettings />
    </SettingsGate>
  );
}
