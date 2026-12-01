import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AccountGreeting } from "@/features/account/components/account-details";
import {
  pageTitle,
  panel,
  primaryButton,
  secondaryButton,
} from "@/components/layout/legacy-styles";

export async function HomePage() {
  const t = await getTranslations("home");
  const common = await getTranslations("common");
  return (
    <div className="grid gap-[18px]">
      <header className="grid gap-1">
        <AccountGreeting />
        <h1 className={pageTitle}>{t("title")}</h1>
      </header>
      <p className="rounded-[10px] border border-solid border-landing-badge-border bg-landing-card px-4 py-3 text-sm">
        {t("previewNote")}
      </p>

      <div className="grid items-start gap-[18px] xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section
          className={`${panel} grid min-h-80 gap-5 bg-linear-to-br from-brand-subtle via-landing-card to-landing-card`}
          aria-labelledby="total-aset"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="grid gap-1">
              <h2
                id="total-aset"
                className="text-xs font-medium tracking-wider text-landing-muted uppercase"
              >
                {t("totalAssets")}
              </h2>
              <p className="text-[24px]/8 font-semibold text-foreground">{t("noAssets")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/deposit" className={secondaryButton}>
                {t("deposit")}
              </Link>
              <Link href="/stocks/aapl" className={secondaryButton}>
                {t("buyApple")}
              </Link>
              <Link href="/withdraw" className={secondaryButton}>
                {t("withdraw")}
              </Link>
            </div>
          </div>
          <div className="grid min-h-30 content-center gap-2 rounded-[10px] border border-dashed border-landing-border p-4">
            <p className="font-medium text-foreground">{t("exploreTitle")}</p>
            <p className="text-sm text-landing-muted">{t("exploreBody")}</p>
            <Link
              href="/markets"
              className="mt-1 w-fit text-sm font-medium text-landing-accent hover:underline"
            >
              {t("openMarkets")}
            </Link>
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-landing-muted">{t("rupiahBalance")}</dt>
              <dd>{common("notAvailable")}</dd>
            </div>
            <div>
              <dt className="text-landing-muted">{t("stockValue")}</dt>
              <dd>—</dd>
            </div>
            <div>
              <dt className="text-landing-muted">{t("appleHeld")}</dt>
              <dd>—</dd>
            </div>
          </dl>
        </section>

        <div className="grid gap-3">
          <section className={`${panel} grid gap-4`} aria-labelledby="apple-beranda">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-full bg-avatar font-semibold text-landing-action"
                >
                  A
                </span>
                <div className="grid gap-0.5">
                  <h2 id="apple-beranda" className="text-[15px] font-semibold text-foreground">
                    Apple
                  </h2>
                  <p className="text-xs text-landing-muted">{t("appleSubtitle")}</p>
                </div>
              </div>
              <figure className="m-0 grid gap-1 text-right">
                <Image
                  src="/app-ui/home-apple-sparkline.svg"
                  alt=""
                  width={120}
                  height={36}
                  loading="eager"
                  unoptimized
                />
                <figcaption className="text-[10px] text-landing-muted">
                  {t("chartCaption")}
                </figcaption>
              </figure>
            </header>
            <Link href="/stocks/aapl" className={primaryButton}>
              {t("viewApple")}
            </Link>
          </section>
          <section
            className={`${panel} grid min-h-39 content-start gap-4`}
            aria-labelledby="aktivitas-terbaru"
          >
            <header className="flex items-center justify-between gap-3">
              <h2 id="aktivitas-terbaru" className="text-[15px] font-semibold text-foreground">
                {t("recentActivity")}
              </h2>
              <Link href="/history" className="text-sm text-primary hover:underline">
                {t("all")}
              </Link>
            </header>
            <p className="text-sm text-landing-muted">{t("noTransactions")}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
