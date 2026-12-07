import { NotificationSettings } from "@/features/settings/components/notification-settings";
import { SettingsGate } from "@/features/settings/components/settings-gate";

export function NotificationSettingsPage() {
  return (
    <SettingsGate>
      <NotificationSettings />
    </SettingsGate>
  );
}
