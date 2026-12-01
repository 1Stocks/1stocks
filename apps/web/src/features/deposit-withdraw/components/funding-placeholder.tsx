import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { pageTitle, panel, primaryButton } from "@/components/layout/legacy-styles";

export async function FundingPage({ withdrawal = false }: { withdrawal?: boolean }) {
  const t = await getTranslations("depositWithdraw");

  return (
    <div className="grid max-w-3xl gap-[18px]">
      <Link href="/home" className="w-fit text-sm text-landing-accent hover:underline">
        {t("backHome")}
      </Link>
      <h1 className={pageTitle}>{withdrawal ? t("withdrawTitle") : t("depositTitle")}</h1>
      <section className={`${panel} grid gap-4`} aria-labelledby="status-dana">
        <div className="grid gap-2">
          <h2 id="status-dana" className="text-lg font-semibold text-foreground">
            {withdrawal ? t("withdrawUnavailable") : t("depositUnavailable")}
          </h2>
          <p className="text-sm text-landing-muted">
            {withdrawal ? t("withdrawDetail") : t("depositDetail")}
          </p>
        </div>
        <dl className="grid gap-3 border-y border-solid border-landing-border py-4 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-landing-muted">{t("amount")}</dt>
            <dd>—</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-landing-muted">{withdrawal ? t("destination") : t("method")}</dt>
            <dd>{t("notAvailable")}</dd>
          </div>
        </dl>
        <button type="button" disabled className={primaryButton}>
          {withdrawal ? t("withdrawAction") : t("depositAction")}
        </button>
      </section>
      <Link href="/stocks/aapl" className="w-fit text-sm text-landing-accent hover:underline">
        {t("tryPreview")}
      </Link>
    </div>
  );
}
