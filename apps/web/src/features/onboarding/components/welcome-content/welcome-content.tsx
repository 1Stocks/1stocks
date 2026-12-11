import type { ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Panel } from "@/components/common/product-controls";

export function WelcomeContent({
  actions,
  disclosure,
  notice,
  language,
}: {
  actions: ReactNode;
  disclosure?: ReactNode;
  notice?: ReactNode;
  language?: ReactNode;
}) {
  const t = useTranslations("simulation");
  return (
    <div className="mx-auto grid min-h-[82svh] max-w-6xl items-center gap-8 pt-6 pb-10 md:grid-cols-[1.1fr_1fr] md:gap-12">
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Image src="/brand/logo-dark.svg" alt="1stocks" width={122} height={32} priority />
          {language}
        </div>
        {notice}
        <h1 className="font-serif text-6xl leading-[.95] sm:text-7xl">
          {t("copy.us_stocks")}
          <br />
          <em className="text-primary">{t("copy.24_hours2")}</em>
        </h1>
        <p className="max-w-md text-base text-muted-foreground">
          {t("copy.buy_us_stock_tokens_like_apple_tesla_and")}
        </p>
        <div className="flex flex-wrap gap-2">{actions}</div>
        <ul className="grid grid-cols-3 gap-3 border-t border-border pt-4 text-sm">
          <li>{t("copy.no_seed_phrase")}</li>
          <li>{t("copy.rupiah_deposit")}</li>
          <li>{t("copy.from_rp50000")}</li>
        </ul>
        {disclosure}
      </div>
      <Panel title="Apple" description="AAPL" className="bg-(image:--product-glow)">
        <Image
          className="w-full"
          src="/app-ui/apple-chart.svg"
          alt={t("copy.apple_price_chart")}
          width={560}
          height={200}
        />
        <p className="text-sm text-muted-foreground">{t("copy.example_buy_rp1000000")}</p>
        <p className="font-serif text-3xl">{t("copy.example_share_quantity")}</p>
      </Panel>
    </div>
  );
}
