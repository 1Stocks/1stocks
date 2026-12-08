"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { notificationPreferenceOrder } from "@/features/settings/model/notification-preferences.mock";
import { useNotificationSettings } from "./use-notification-settings";

export function NotificationSettings() {
  const t = useTranslations("settings.notifications");
  const { preferences, toggle } = useNotificationSettings();

  return (
    <div className="grid gap-4 lg:gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
      </div>

      <Card className="py-1">
        <CardContent className="grid">
          {notificationPreferenceOrder.map((id, index) => (
            <div key={id}>
              {index > 0 ? <Separator /> : null}
              <Field orientation="horizontal" className="min-h-14">
                <FieldLabel
                  htmlFor={`notification-${id}`}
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
    </div>
  );
}
