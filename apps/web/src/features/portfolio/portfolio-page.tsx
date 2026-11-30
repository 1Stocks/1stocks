import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { OfficialHoldings } from "./components/official-holdings";
import { PortfolioWallet } from "@/features/account/components/account-details";
import { pageTitle, panel, primaryButton } from "@/components/layout/legacy-styles";

export async function PortfolioPage() {
  const t = await getTranslations("portfolio");
  return (
    <div className="grid gap-[18px]">
      <h1 className={pageTitle}>{t("title")}</h1>
      <div className="grid items-start gap-[18px] xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section
          className={`${panel} grid min-h-56 content-center justify-items-start gap-3`}
          aria-labelledby="aset-saham"
        >
          <h2 id="aset-saham" className="text-lg font-semibold text-foreground">
            {t("officialTitle")}
          </h2>
          <p className="text-sm text-landing-muted">{t("officialBody")}</p>
          <OfficialHoldings symbol="AAPL" />
          <Link href="/markets" className={primaryButton}>
            {t("exploreMarkets")}
          </Link>
        </section>
        <section
          className={`${panel} grid justify-items-start gap-3 text-sm`}
          aria-labelledby="dompet-portofolio"
        >
          <h2 id="dompet-portofolio" className="text-base font-semibold text-foreground">
            {t("walletTitle")}
          </h2>
          <PortfolioWallet />
        </section>
      </div>
    </div>
  );
}
