import { AppearanceSettings } from "@/features/settings/components/appearance-settings";
import { SettingsGate } from "@/features/settings/components/settings-gate";

export function AppearanceSettingsPage() {
  return (
    <SettingsGate>
      <AppearanceSettings />
    </SettingsGate>
  );
}
