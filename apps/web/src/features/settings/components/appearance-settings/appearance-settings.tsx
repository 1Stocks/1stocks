"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import { FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  const current = locales.find((item) => item.id === locale) ?? locales[0];

  return (
    <Card className="max-w-3xl">
      <CardContent className="grid gap-4">
        <h1 className="text-lg font-semibold">{t("title")}</h1>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">{t("displayCurrency")}</p>
            <p className="text-sm text-muted-foreground">{t("currencyNote")}</p>
          </div>
          <RadioGroup
            value={currency}
            onValueChange={(value) => {
              if (isDisplayCurrency(value)) setCurrency(value);
            }}
            className="grid w-fit grid-cols-2 gap-1 rounded-lg bg-background p-1"
            aria-label={t("displayCurrency")}
          >
            {displayCurrencies.map((option) => (
              <FieldLabel
                key={option}
                className="h-8 w-auto cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm text-muted-foreground has-data-checked:bg-secondary has-data-checked:text-foreground"
              >
                <RadioGroupItem value={option} className="sr-only" />
                <span aria-hidden>{option === "idr" ? "🇮🇩" : "🇺🇸"}</span>
                {t(option)}
              </FieldLabel>
            ))}
          </RadioGroup>
        </div>
        <Separator />
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium">{t("language")}</p>
          <Select
            value={locale}
            onValueChange={(value) => {
              if (value === "id" || value === "en") void chooseLocale(value);
            }}
          >
            <SelectTrigger aria-label={t("language")}>
              <SelectValue>
                <span aria-hidden>{current.flag}</span>
                {t(current.id)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              {locales.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  <span aria-hidden>{item.flag}</span>
                  {t(item.id)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
