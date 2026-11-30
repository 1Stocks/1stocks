import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { AccountMenu } from "@/features/account/components/account-menu";
import { AppNavigation } from "@/components/layout/app-navigation";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { MarketSearch } from "@/features/markets/components/market-search";
import { primaryButton, secondaryButton } from "@/components/layout/legacy-styles";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations("navigation");
  const common = await getTranslations("common");
  return (
    <div className="dashboard grid min-h-svh bg-landing-canvas text-landing-text scheme-dark lg:grid-cols-[232px_minmax(0,1fr)]">
      <a
        href="#konten-aplikasi"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:bg-landing-accent focus:p-3 focus:text-landing-action"
      >
        {common("skipToContent")}
      </a>
      <aside className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-solid border-landing-border bg-sidebar p-3 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:items-stretch lg:gap-3 lg:border-r lg:border-b-0 lg:p-3.5">
        <Link
          href="/home"
          aria-label={t("homeLink")}
          className="col-start-1 row-start-1 flex w-fit items-center gap-2.5 px-2 py-2 text-lg font-semibold lg:py-2.5"
        >
          <Image src="/app-ui/brand.svg" alt="" width={26} height={26} unoptimized />
          One<span className="text-landing-accent">Stocks</span>
        </Link>
        <AppNavigation />
        <div className="col-start-2 row-start-1 lg:mt-auto">
          <AccountMenu buttonClass={secondaryButton} />
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex flex-wrap items-center gap-2.5 border-b border-solid border-landing-border px-4 py-2.5 sm:flex-nowrap sm:px-6">
          <MarketSearch id="pencarian-global" className="min-w-40 flex-1 sm:max-w-[380px]" />
          <span className="mr-auto hidden rounded-full border border-solid border-landing-border bg-landing-card px-3 py-1 text-xs text-landing-muted md:inline">
            {t("purchasePreview")}
          </span>
          <div className="ml-auto flex items-center gap-2.5">
            <LanguageToggle />
            <details className="relative">
              <summary
                aria-label={t("notifications")}
                className="grid min-h-10 w-10 cursor-pointer list-none place-items-center rounded-[10px] border border-solid border-landing-border bg-landing-card hover:bg-landing-badge"
              >
                <Image src="/app-ui/notification.svg" alt="" width={18} height={18} unoptimized />
              </summary>
              <p className="absolute top-full right-0 z-10 mt-2 w-48 rounded-[10px] border border-solid border-landing-border bg-landing-card p-3 text-sm shadow-lg">
                {t("noNotifications")}
              </p>
            </details>
            <Link href="/deposit" className={`${primaryButton} min-h-10!`}>
              {t("deposit")}
            </Link>
          </div>
        </header>
        <div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 border-b border-solid border-landing-border px-4 py-1.5 text-xs sm:px-6">
          <Link href="/stocks/aapl" className="font-medium hover:text-landing-accent">
            AAPL
          </Link>
          <span className="text-landing-accent">{t("previewAvailable")}</span>
          <Link href="/markets" className="ml-auto text-landing-muted hover:text-landing-accent">
            {t("viewMarkets")}
          </Link>
        </div>
        <main
          id="konten-aplikasi"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1550px] px-4 pt-6 pb-12 outline-none sm:px-6"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
