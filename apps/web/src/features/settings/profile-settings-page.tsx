import { ProfilePanel } from "@/features/settings/components/profile-panel";
import { SettingsGate } from "@/features/settings/components/settings-gate";
import type { ComplianceStatus } from "@/features/settings/model/profile-compliance";

export function ProfileSettingsPage({ compliance }: { compliance?: ComplianceStatus }) {
  return (
    <SettingsGate>
      <ProfilePanel compliance={compliance} />
    </SettingsGate>
  );
}
