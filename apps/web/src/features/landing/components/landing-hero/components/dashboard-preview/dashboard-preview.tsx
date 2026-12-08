import Image from "next/image";
import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import styles from "../../../../landing.module.css";

const chartBars = [
  18, 24, 15, 22, 34, 24, 31, 23, 34, 39, 24, 43, 48, 30, 40, 51, 39, 60, 52, 73, 58, 75, 64, 80,
];
const metrics = [
  ["apple", "Rp5.857.470"],
  ["capital", "Rp52.480 T"],
  ["volume", "Rp142,8 M"],
  ["change", "+0,91%"],
] as const;
const sidebar = ["home", "funding", "markets", "history", "earn"] as const;

export async function DashboardPreview() {
  const t = await getTranslations("landing.goldify.preview");
  return (
    <figure className={styles.dashboard}>
      <figcaption className="sr-only">{t("label")}</figcaption>
      <div className={styles.dashboardContents} aria-hidden="true">
        <aside className={styles.dashboardSide}>
          <Image src="/brand/logo-dark.svg" width={99} height={28} alt="" />
          <span>AAPL / IDR</span>
          {sidebar.map((key) => (
            <p key={key}>{t(`nav.${key}`)}</p>
          ))}
        </aside>
        <div className={styles.dashboardMain}>
          <div className={styles.metrics}>
            {metrics.map(([key, value]) => (
              <div key={key}>
                <p>{t(`metrics.${key}`)}</p>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <div className={styles.tradeGrid}>
            <div className={styles.tradeCard}>
              <strong>AAPL / IDR</strong>
              <p>{t("balance")}</p>
              <strong>Rp12.480.000</strong>
              <div className={styles.tradeTabs}>
                <span>{t("sell")}</span>
                <span>{t("buy")}</span>
              </div>
              <p>{t("amount")}</p>
              <strong>Rp1.000.000</strong>
              <p>{t("estimate")}</p>
              <strong>0,1698 AAPL</strong>
            </div>
            <div className={styles.marketChart}>
              <p>AAPL / IDR · 24H</p>
              <Image
                src="/landing/goldify/figma/hero-chart-line.svg"
                alt=""
                width={497}
                height={167}
                className={styles.sparkline}
              />
              <div className={styles.volume}>
                {chartBars.map((height, index) => (
                  <i key={index} style={{ "--bar-height": `${height}%` } as CSSProperties} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
