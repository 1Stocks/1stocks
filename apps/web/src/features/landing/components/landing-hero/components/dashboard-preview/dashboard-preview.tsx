"use client";

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChartNoAxesCombined,
  History,
  House,
} from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import { SampleChart } from "../../../sample-chart";
import { demoSides, demoStocks } from "./dashboard-preview.constants";
import styles from "./dashboard-preview.module.css";
import { useDashboardPreview } from "./use-dashboard-preview";

const sidebar = [
  { key: "home", Icon: House },
  { key: "funding", Icon: ArrowDownToLine },
  { key: "markets", Icon: ChartNoAxesCombined },
  { key: "history", Icon: History },
  { key: "earn", Icon: ArrowUpFromLine },
] as const;

export function DashboardPreview() {
  const locale = useActiveLocale();
  const t = useTranslations("landing.goldify.preview");
  const { stock, variation, setSymbol, side, setSide, amount, changeAmount } =
    useDashboardPreview();
  const metrics = [
    { label: stock.symbol + " / IDR", value: formatRupiah(stock.price, locale) },
    {
      label: t("metrics.capital"),
      value: formatRupiah(stock.cap, locale, { notation: "compact" }),
    },
    {
      label: t("metrics.volume"),
      value: formatRupiah(stock.volume, locale, { notation: "compact" }),
    },
    {
      label: t("metrics.change"),
      value: formatNumber(stock.change, locale, {
        style: "percent",
        signDisplay: "always",
        maximumFractionDigits: 2,
      }),
    },
  ];
  const shares = formatNumber(amount / stock.price, locale, { maximumFractionDigits: 4 });

  return (
    <section className={styles.dashboard} aria-label={t("label")}>
      <aside className={styles.sidebar} aria-hidden="true">
        <Image src="/brand/logo-dark.svg" width={90} height={26} alt="" />
        {sidebar.map(({ key, Icon }) => (
          <span key={key}>
            <Icon size={14} /> {t(`nav.${key}`)}
          </span>
        ))}
      </aside>
      <div className={styles.body}>
        <header className={styles.header}>
          <span>{t("demo")}</span>
          <Select
            value={stock.symbol}
            onValueChange={(value) => {
              if (value) setSymbol(value);
            }}
          >
            <SelectTrigger aria-label={t("stock")} className={styles.stock}>
              {stock.symbol} ({stock.name})
            </SelectTrigger>
            <SelectContent align="end" alignItemWithTrigger={false}>
              <SelectGroup>
                {demoStocks.map(({ symbol, name }) => (
                  <SelectItem key={symbol} value={symbol}>
                    {symbol} ({name})
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </header>
        <dl className={styles.metrics}>
          {metrics.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.grid}>
          <div className={styles.order}>
            <h2>{stock.symbol} / IDR</h2>
            <div className={styles.balance}>
              <span>{t("balance")}</span>
              <strong>{formatRupiah(12_400_000, locale)}</strong>
            </div>
            <ToggleGroup
              value={[side]}
              aria-label={t("side")}
              className={styles.sides}
              onValueChange={([value]) => {
                const selected = demoSides.find((item) => item === value);
                if (selected) setSide(selected);
              }}
            >
              {demoSides.map((value) => (
                <ToggleGroupItem key={value} value={value} data-side={value}>
                  {t(value)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <dl className={styles.amounts}>
              <div>
                <dt>{t("amount")}</dt>
                <dd>
                  <strong>{formatRupiah(amount, locale)}</strong>
                  <Button size="sm" variant="ghost" onClick={changeAmount}>
                    {t("changeAmount")}
                  </Button>
                </dd>
              </div>
              <div>
                <dt>{t(side === "buy" ? "estimate" : "sharesSold")}</dt>
                <dd>
                  <strong>
                    {shares} {stock.symbol}
                  </strong>
                </dd>
              </div>
            </dl>
          </div>
          <SampleChart symbol={stock.symbol} variation={variation} />
        </div>
      </div>
    </section>
  );
}
