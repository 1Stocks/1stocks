"use client";

import { useState } from "react";
import {
  mockNotificationPreferences,
  type NotificationPreference,
} from "@/features/settings/model/notification-preferences.mock";

export function useNotificationSettings() {
  const [preferences, setPreferences] = useState(mockNotificationPreferences);

  function toggle(id: NotificationPreference, checked: boolean) {
    setPreferences((current) => ({ ...current, [id]: checked }));
  }

  return { preferences, toggle };
}
