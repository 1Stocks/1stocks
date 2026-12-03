import Image from "next/image";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { SkipLink } from "@/components/common/skip-link";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { LandingEntry } from "@/features/landing/components/landing-entry";
import { LandingHeroActions } from "@/features/landing/components/landing-hero-actions";
import { LandingInformation } from "@/features/landing/components/landing-information";
import { LandingCalculatorProvider } from "@/features/landing/landing-calculator-context";
import { illustrativeSnapshot } from "@/features/landing/landing.constants";
import { defaultLocale, isLocale } from "@/i18n/config";
import { formatRupiah } from "@/lib/formatters";

const contentWidth = "mx-auto w-full max-w-[90rem] px-5 sm:px-8 lg:px-16 xl:px-25";

async function MarketSnapshot() {
  const t = await getTranslations("landing");
  const locale = await getLocale();
  const active = isLocale(locale) ? locale : defaultLocale;
  return (
    <Card aria-labelledby="apple-snapshot">
      <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)_minmax(0,1fr)] lg:items-center">
        <div className="grid gap-1">
          <h2
            id="apple-snapshot"
            className="text-[11px] leading-[18px] font-normal text-muted-foreground"
          >
            {t("snapshotCompany")}
          </h2>
          <p className="text-big-num text-foreground tabular-nums">
            {formatRupiah(illustrativeSnapshot.apple, active)}
          </p>
          <p className="text-xs leading-[18px] text-primary">{t("snapshotChange")}</p>
        </div>
        <Image
          src="/landing/apple-sparkline.svg"
          width={360}
          height={64}
          alt=""
          className="block h-auto max-w-full justify-self-center lg:-translate-x-2"
          unoptimized
        />
        <section
          aria-label={t("comparison")}
          className="sm:col-span-2 lg:col-span-1 lg:justify-self-end"
        >
          <DetailList className="gap-2">
            <DetailRow label={t("backedToken")} value={t("notAvailable")} />
            <DetailRow
              label={t("xstocksToken")}
              value={formatRupiah(illustrativeSnapshot.aaplx, active)}
              numeric
            />
            <DetailRow
              label={t("ondoToken")}
              value={
                <span className="text-issuer-ondo">
                  {formatRupiah(illustrativeSnapshot.aaplon, active)}
                </span>
              }
              numeric
            />
          </DetailList>
        </section>
      </CardContent>
    </Card>
  );
}

export async function LandingPage() {
  const t = await getTranslations("landing");
  return (
    <LandingCalculatorProvider>
      <div className="min-h-svh bg-background text-foreground scheme-dark">
        <SkipLink />
        <header className={`${contentWidth} pt-6 lg:pt-9`}>
          <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 lg:h-11 lg:grid-cols-[1fr_auto_auto] lg:gap-7">
            <Link
              href="/"
              className="col-start-1 row-start-1 flex w-fit items-center gap-2.5 text-[19px] leading-8 font-semibold text-foreground no-underline"
            >
              <Image src="/landing/brand-mark.svg" alt="" width={22} height={22} unoptimized />
              {t("brandName")}
            </Link>
            <nav
              aria-label={t("mainNav")}
              className="col-span-2 col-start-1 row-start-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:gap-7"
            >
              <Link href="/markets" className="text-foreground no-underline hover:text-primary">
                {t("markets")}
              </Link>
              <a href="#cara-kerja" className="text-foreground no-underline hover:text-primary">
                {t("howItWorks")}
              </a>
              <a
                href="#disclaimer"
                className="text-muted-foreground no-underline hover:text-primary"
              >
                {t("disclaimer")}
              </a>
            </nav>
            <div className="col-start-2 row-start-1 flex items-center gap-2 justify-self-end lg:col-start-3">
              <LanguageToggle />
              <LandingEntry compact />
            </div>
          </div>
        </header>

        <main id="app-content" tabIndex={-1} className="outline-none">
          <div
            className={`${contentWidth} flex flex-col gap-12 pt-14 pb-8 lg:min-h-[calc(100svh-5rem)] lg:gap-0 lg:pt-0 lg:pb-11`}
          >
            <section
              id="mulai"
              tabIndex={-1}
              aria-labelledby="judul-landing"
              className="flex scroll-mt-6 flex-col items-center gap-5 text-center lg:my-auto lg:min-h-[353px]"
            >
              <Badge variant="brand" className="rounded-full px-3.5">
                {t("badge")}
              </Badge>
              <h1
                id="judul-landing"
                className="max-w-[820px] text-4xl/10 font-semibold text-balance text-foreground [font-optical-sizing:none] lg:text-[56px]/16"
              >
                {t.rich("headline", {
                  line: (chunks) => <span className="lg:block">{chunks}</span>,
                })}
              </h1>
              <p className="max-w-[640px] text-base/6 lg:text-[17px]/[26px]">{t("intro")}</p>
              <LandingHeroActions />
            </section>
            <MarketSnapshot />
          </div>
          <div className={contentWidth}>
            <LandingInformation />
          </div>
        </main>
      </div>
    </LandingCalculatorProvider>
  );
}
