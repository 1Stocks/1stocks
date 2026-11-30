import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AccountProfile } from "@/features/account/components/account-details";
import { pageTitle, panel, secondaryButton } from "@/components/layout/legacy-styles";

export async function SettingsPanel({ security = false }: { security?: boolean }) {
  const t = await getTranslations("settings");
  const title = security ? t("security") : t("profile");

  return (
    <div className="grid gap-[18px]">
      <h1 className={pageTitle}>{t("title")}</h1>
      <div className="grid gap-[18px] md:grid-cols-[minmax(180px,228px)_minmax(0,1fr)]">
        <nav aria-label={t("sections")} className="flex flex-wrap content-start gap-2 md:flex-col">
          <Link
            href="/settings"
            aria-current={!security ? "page" : undefined}
            className={`${secondaryButton} aria-[current]:border-landing-accent aria-[current]:text-landing-accent md:justify-start`}
          >
            {t("profile")}
          </Link>
          <Link
            href="/settings/security"
            aria-current={security ? "page" : undefined}
            className={`${secondaryButton} aria-[current]:border-landing-accent aria-[current]:text-landing-accent md:justify-start`}
          >
            {t("security")}
          </Link>
          <Link href="/help" className={`${secondaryButton} md:justify-start`}>
            {t("help")}
          </Link>
          <Link href="/#disclaimer" className={`${secondaryButton} md:justify-start`}>
            {t("disclaimer")}
          </Link>
        </nav>
        <section className={`${panel} grid gap-4`} aria-label={title}>
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <AccountProfile security={security} />
          <p className="border-t border-solid border-landing-border pt-3 text-sm text-landing-muted">
            {security ? t("passkeys") : t("verification")}
          </p>
        </section>
      </div>
    </div>
  );
}
