"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { EarnConfirmation } from "./components/earn-confirmation";
import { EarnForm } from "./components/earn-form";
import { EarnGuide } from "./components/earn-guide";
import { EarnOverview } from "./components/earn-overview";
import { EarnStockList } from "./components/earn-stock-list";
import type { EarnStock } from "./model/earn-ledger";
import { useEarn } from "./use-earn";
import styles from "./earn.module.css";

export function EarnPage({
  stocks,
  mockDevnet,
  initialSymbol,
}: {
  stocks: EarnStock[];
  mockDevnet: boolean;
  initialSymbol?: string;
}) {
  const t = useTranslations("earn");
  const earn = useEarn(stocks, mockDevnet, initialSymbol);
  const formRef = useRef<HTMLElement>(null);

  function selectFromList(symbol: string) {
    earn.select(symbol);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    formRef.current?.scrollIntoView({
      behavior: reduceMotion ? "instant" : "smooth",
      block: "nearest",
    });
  }

  return (
    <div className={cn(styles.surface, "grid gap-[18px]")}>
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3">
        <h1 className="font-serif text-[34px] leading-[1.2] sm:text-[38px]">Earn</h1>
        <Badge
          variant="outline"
          title={t(earn.wallet.sample ? "demoNotice" : "walletDemoNotice")}
          className="h-6"
        >
          {t("demo")}
        </Badge>
        <p className="col-span-2 text-[15px] text-muted-foreground">{t("intro")}</p>
      </header>
      <div className="grid items-start gap-[18px] min-[961px]:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <div className="grid min-w-0 gap-3">
          <EarnOverview earn={earn} onSelect={selectFromList} />
          <EarnGuide />
        </div>
        <div className="grid min-w-0 gap-3">
          <section ref={formRef} aria-label={t("orderForm")} className="scroll-mt-28">
            <EarnForm earn={earn} />
          </section>
          <EarnStockList earn={earn} onSelect={selectFromList} />
        </div>
      </div>
      {earn.review && <EarnConfirmation earn={earn} review={earn.review} />}
    </div>
  );
}
