import { ExportKey } from "@/features/settings/components/export-key";
import { SettingsGate } from "@/features/settings/components/settings-gate";

export function ExportKeyPage() {
  return (
    <SettingsGate>
      <ExportKey />
    </SettingsGate>
  );
}
