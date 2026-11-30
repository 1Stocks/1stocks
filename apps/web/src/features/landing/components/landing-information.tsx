import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { LegacyCalculator } from "@/features/landing/legacy/legacy-calculator";
import { defaultLocale, isLocale } from "@/i18n/config";
import { formatNumber, formatRupiah } from "@/lib/formatters";

const presets = [100000, 250000, 500000] as const;

const sampleAction =
  "min-h-11 cursor-pointer rounded-full border-0 bg-landing-accent px-5 text-sm font-medium text-landing-action hover:bg-landing-accent-hover disabled:cursor-default disabled:opacity-60";

async function SampleCalculator() {
  const t = await getTranslations("landing");
  const locale = await getLocale();
  const active = isLocale(locale) ? locale : defaultLocale;
  return (
    <details
      id="estimasi"
      className="mt-7 rounded-2xl border border-solid border-landing-border bg-landing-card"
    >
      <summary className="cursor-pointer px-5 py-4 font-medium text-foreground">
        {t("sample.summary")}
      </summary>
      <div className="grid max-w-xl gap-4 px-5 pb-5">
        <header>
          <h3 id="order-title" className="text-lg font-semibold text-foreground">
            {t("sample.title")}
          </h3>
          <p className="mt-1 text-sm text-landing-muted">
            {t("sample.price", { price: formatRupiah(4_000_000, active) })}
          </p>
        </header>

        <form id="estimate-form" aria-labelledby="order-title" className="grid gap-3">
          <label htmlFor="nominal" className="text-sm">
            {t("sample.amount")}
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-solid border-landing-border bg-landing-canvas px-3 py-2.5">
            <span aria-hidden="true">Rp</span>
            <input
              id="nominal"
              name="amount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={12}
              defaultValue={formatNumber(250_000, active)}
              aria-describedby="amount-help"
              className="min-w-0 flex-1 border-0 bg-transparent text-foreground aria-invalid:text-destructive"
            />
          </div>
          <p id="amount-help" className="text-sm text-destructive empty:hidden" />
          <div role="group" aria-label={t("sample.amountChoices")} className="flex flex-wrap gap-2">
            {presets.map((amount) => (
              <button
                key={amount}
                type="button"
                data-amount={amount}
                aria-pressed={amount === 250000}
                className="min-h-10 cursor-pointer rounded-full border border-solid border-landing-border bg-landing-canvas px-3 text-sm text-landing-text aria-pressed:border-landing-accent aria-pressed:text-landing-accent"
              >
                {formatRupiah(amount, active)}
              </button>
            ))}
          </div>
          <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 text-sm">
            <dt>{t("sample.fee")}</dt>
            <dd id="estimate-fee">{formatRupiah(1250, active)}</dd>
            <dt>{t("sample.tokens")}</dt>
            <dd id="estimate-tokens">{t("sample.exampleTokens")}</dd>
          </dl>
          <button className={sampleAction} type="submit">
            {t("sample.review")}
          </button>
          <p id="estimate-live" className="sr-only" aria-live="polite" aria-atomic="true" />
        </form>

        <section id="order-review" className="grid gap-3" aria-labelledby="review-title" hidden>
          <h3 id="review-title" tabIndex={-1} className="text-lg font-semibold text-foreground">
            {t("sample.reviewTitle")}
          </h3>
          <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 text-sm">
            <dt>{t("sample.amount")}</dt>
            <dd id="review-amount" />
            <dt>{t("sample.fee")}</dt>
            <dd id="review-fee" />
            <dt>{t("sample.total")}</dt>
            <dd id="review-total" />
            <dt>{t("sample.tokens")}</dt>
            <dd id="review-tokens" />
          </dl>
          <p className="text-sm text-landing-muted">{t("sample.feeNote")}</p>
          <div className="flex flex-wrap gap-2">
            <button id="finish-preview" className={sampleAction} type="button">
              {t("sample.finish")}
            </button>
            <button
              id="edit-order"
              type="button"
              className="min-h-11 cursor-pointer rounded-full border border-solid border-landing-border bg-transparent px-4 text-sm text-landing-text"
            >
              {t("sample.editAmount")}
            </button>
          </div>
        </section>

        <section
          id="portofolio"
          aria-labelledby="portfolio-title"
          className="border-0 border-t border-solid border-landing-border pt-4"
        >
          <h3
            id="portfolio-title"
            tabIndex={-1}
            className="text-base font-semibold text-foreground"
          >
            {t("sample.resultTitle")}
          </h3>
          <div className="mt-1 text-sm text-landing-muted" aria-live="polite">
            <p id="portfolio-state-title">{t("sample.emptyTitle")}</p>
            <p id="portfolio-state-detail">{t("sample.emptyDetail")}</p>
          </div>
        </section>
        <LegacyCalculator />
      </div>
    </details>
  );
}

export async function LandingInformation() {
  const t = await getTranslations("landing");
  const steps = [t("step1"), t("step2"), t("step3")];
  return (
    <>
      <section
        id="cara-kerja"
        aria-labelledby="cara-kerja-judul"
        className="border-0 border-t border-solid border-landing-border py-10 sm:py-14"
      >
        <h2 id="cara-kerja-judul" className="text-2xl font-semibold text-foreground">
          {t("howItWorks")}
        </h2>
        <ol className="mt-5 grid list-none gap-3 p-0 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step}
              className="flex items-baseline gap-3 rounded-xl border border-solid border-landing-border bg-landing-card p-4 text-sm/6"
            >
              <span className="font-medium text-landing-accent" aria-hidden="true">
                {index + 1}.
              </span>
              {step}
            </li>
          ))}
        </ol>
        <SampleCalculator />
      </section>
      <section
        id="disclaimer"
        aria-labelledby="disclaimer-judul"
        className="border-0 border-t border-solid border-landing-border py-10 sm:py-14"
      >
        <h2 id="disclaimer-judul" className="text-2xl font-semibold text-foreground">
          {t("disclaimer")}
        </h2>
        <p className="mt-3 max-w-2xl text-sm/6 text-landing-muted">{t("disclaimerBody")}</p>
        <Link
          href="/stocks/aapl"
          className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-landing-accent hover:underline"
        >
          {t("viewAppleEstimate")}
        </Link>
      </section>
    </>
  );
}
