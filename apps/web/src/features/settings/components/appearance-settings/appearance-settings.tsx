"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { displayCurrencies, isDisplayCurrency } from "@/features/settings/model/appearance";
import { useAppearanceSettings } from "./use-appearance-settings";

const locales = [
  { id: "id", flag: "🇮🇩" },
  { id: "en", flag: "🇺🇸" },
] as const;

export function AppearanceSettings() {
  const t = useTranslations("settings.appearance");
  const { locale, currency, setCurrency, chooseLocale } = useAppearanceSettings();

  return (
    <div className="grid gap-4 lg:gap-6">
      <h2 className="text-lg font-semibold">{t("title")}</h2>

      <Card>
        <CardContent className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
          <p className="text-sm font-medium">{t("language")}</p>
          <RadioGroup
            value={locale}
            onValueChange={(value) => {
              if (value === "id" || value === "en") void chooseLocale(value);
            }}
            className="grid w-full grid-cols-2 gap-1 rounded-lg bg-background p-1"
            aria-label={t("language")}
          >
              {locales.map((item) => (
                <FieldLabel
                  key={item.id}
                  className="h-7 w-auto cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm text-muted-foreground has-data-checked:bg-secondary has-data-checked:text-foreground"
                >
                  <RadioGroupItem value={item.id} className="sr-only" />
                  <span aria-hidden>{item.flag}</span>
                  {t(item.id)}
                </FieldLabel>
              ))}
          </RadioGroup>

          <Separator className="sm:col-span-2" />

          <p className="text-sm font-medium">{t("displayCurrency")}</p>
          <RadioGroup
            value={currency}
            onValueChange={(value) => {
              if (isDisplayCurrency(value)) setCurrency(value);
            }}
            className="grid w-full grid-cols-2 gap-1 rounded-lg bg-background p-1"
            aria-label={t("displayCurrency")}
          >
              {displayCurrencies.map((option) => (
                <FieldLabel
                  key={option}
                  className="h-7 w-auto cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm text-muted-foreground has-data-checked:bg-secondary has-data-checked:text-foreground"
                >
                  <RadioGroupItem value={option} className="sr-only" />
                  <span aria-hidden>{option === "idr" ? "🇮🇩" : "🇺🇸"}</span>
                  {t(option)}
                </FieldLabel>
              ))}
          </RadioGroup>
        </CardContent>
      </Card>
    </div>
  );
}
