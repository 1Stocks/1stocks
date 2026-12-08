"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { notificationPreferenceOrder } from "@/features/settings/model/notification-preferences.mock";
import { useNotificationSettings } from "./use-notification-settings";

export function NotificationSettings() {
  const t = useTranslations("settings.notifications");
  const { preferences, toggle } = useNotificationSettings();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{t("title")}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-1">
        {notificationPreferenceOrder.map((id, index) => (
          <div key={id}>
            {index > 0 ? <Separator /> : null}
            <Field className="py-3 sm:flex-row sm:items-center sm:justify-between">
              <FieldLabel
                htmlFor={`notification-${id}`}
                className="min-w-0 font-normal break-words text-foreground"
              >
                {id === "priceMove"
                  ? t.rich("priceMove", {
                      mono: (chunks) => <span className="font-mono tabular-nums">{chunks}</span>,
                    })
                  : t(id)}
              </FieldLabel>
              <Switch
                id={`notification-${id}`}
                checked={preferences[id]}
                onCheckedChange={(checked) => toggle(id, checked)}
              />
            </Field>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
