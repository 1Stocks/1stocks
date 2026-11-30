"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { isLocale, type Locale } from "@/i18n/config";
import { setLocale } from "@/i18n/set-locale";
import { useActiveLocale } from "@/i18n/use-locale";

export function LanguageToggle() {
  const t = useTranslations("common");
  const locale = useActiveLocale();
  const router = useRouter();

  async function changeLocale(groupValue: readonly string[]) {
    const next = groupValue.find((item) => item !== locale) ?? groupValue[0];
    if (!isLocale(next) || next === locale) return;
    await setLocale(next);
    router.refresh();
  }

  return (
    <ToggleGroup
      value={[locale]}
      onValueChange={(groupValue) => void changeLocale(groupValue)}
      variant="outline"
      size="sm"
      aria-label={t("language")}
    >
      <LocaleItem value="id" label={t("localeId")} description={t("localeIdLabel")} />
      <LocaleItem value="en" label={t("localeEn")} description={t("localeEnLabel")} />
    </ToggleGroup>
  );
}

function LocaleItem({
  value,
  label,
  description,
}: {
  value: Locale;
  label: string;
  description: string;
}) {
  return (
    <ToggleGroupItem value={value} aria-label={description}>
      {label}
    </ToggleGroupItem>
  );
}
