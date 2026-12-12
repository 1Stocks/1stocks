"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { isLocale } from "@/i18n/config";
import { setLocale } from "@/i18n/set-locale";
import { useActiveLocale } from "@/i18n/use-locale";
import styles from "../landing-footer/landing-footer.module.css";

export function LandingLanguage() {
  const t = useTranslations("common");
  const locale = useActiveLocale();
  const router = useRouter();

  async function changeLocale(value: string | null) {
    if (!value || !isLocale(value) || value === locale) return;
    await setLocale(value);
    router.refresh();
  }

  return (
    <div className={styles.language}>
      <Select value={locale} onValueChange={(value) => void changeLocale(value)}>
        <SelectTrigger aria-label={t("language")} className={styles.languageTrigger}>
          {locale === "id" ? (
            <Image src="/landing/id-flag.svg" alt="" width={20} height={14} />
          ) : null}
          {t(locale === "id" ? "localeId" : "localeEn")}
          <Image src="/landing/chevron.svg" alt="" width={12} height={12} />
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger={false}>
          <SelectItem value="id">{t("localeIdLabel")}</SelectItem>
          <SelectItem value="en">{t("localeEnLabel")}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
