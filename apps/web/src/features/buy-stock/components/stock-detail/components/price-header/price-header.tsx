"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah, formatUsd } from "@/lib/formatters";
import type { TradingProfile } from "@/types/trading-profile.types";

export function PriceHeader({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const change = profile.changePct;
  const positive = (change ?? 0) >= 0;
  const [open, setOpen] = useState(false);
  const issuerLine =
    profile.tradable && profile.exchange
      ? `${profile.exchange}: ${profile.ticker}`
      : profile.issuers.length > 0
        ? `${profile.ticker} · ${t("trade.tokenShares")} · ${profile.issuers.map((issuer) => issuer.token).join(" · ")}`
        : profile.exchange
          ? `${profile.exchange}: ${profile.ticker}`
          : profile.ticker;

  return (
    <header className="flex min-w-0 items-end justify-between gap-6 max-sm:flex-col max-sm:items-start max-sm:gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              className="h-auto gap-3 px-0 py-0 hover:bg-transparent"
              aria-label={t("trade.switcher")}
            />
          }
        >
          <StockLogo symbol={profile.ticker} className="size-10 bg-avatar text-foreground" />
          <span className="grid text-left">
            <h1 className="font-display text-[28px] leading-[42px] font-semibold tracking-[-0.28px] text-foreground">
              {profile.displayName}
            </h1>
            <span className="text-[13.5px] leading-[20.25px] text-muted-foreground">
              {issuerLine}
            </span>
          </span>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[340px] rounded-[14px] border border-border-card bg-card p-2.5 shadow-[0_20px_48px_rgb(0_0_0/0.65)]"
        >
          <ul className="grid gap-1">
            {profile.peers.map((peer) => {
              const selected = peer.ticker === profile.ticker;
              const up = (peer.changePct ?? 0) >= 0;
              return (
                <li key={peer.ticker}>
                  <Link
                    href={`/stocks/${peer.ticker.toLowerCase()}`}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between gap-2.5 rounded-[10px] px-3 py-2 ${selected ? "bg-secondary" : "hover:bg-secondary/60"}`}
                  >
                    <span className="grid">
                      <span
                        className={`text-[13.5px] leading-4 font-bold ${selected ? "text-primary" : "text-foreground"}`}
                      >
                        {peer.ticker}
                      </span>
                      <span className="text-[11.5px] leading-[14px] text-muted-foreground">
                        {peer.name} · {t("trade.issuerCount", { count: peer.issuerCount })}
                      </span>
                    </span>
                    <span className="grid text-right">
                      <span className="text-[13px] leading-4 font-semibold text-foreground">
                        {peer.priceIdr === null ? "—" : formatRupiah(peer.priceIdr, locale)}
                      </span>
                      <span
                        className={`text-[11.5px] leading-[14px] font-medium ${up ? "text-success" : "text-destructive"}`}
                      >
                        {peer.changePct === null
                          ? ""
                          : `${up ? "+" : ""}${formatNumber(peer.changePct, locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </PopoverContent>
      </Popover>
      <div className="grid justify-items-end">
        <p className="font-display text-[34px] leading-[51px] font-semibold tracking-[-0.68px] text-foreground">
          {profile.referencePriceIdr === null
            ? t("trade.priceUnavailable")
            : formatRupiah(profile.referencePriceIdr, locale)}
        </p>
        <p className="flex items-center gap-2 font-mono text-[13.5px] leading-[20.25px] tabular-nums">
          <span className="text-muted-foreground">
            {profile.referencePriceUsd === null
              ? null
              : formatUsd(profile.referencePriceUsd, locale)}
          </span>
          {change === null ? null : (
            <span className={positive ? "text-success" : "text-destructive"}>
              {positive ? "+" : ""}
              {formatNumber(change, locale, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              %
            </span>
          )}
        </p>
      </div>
    </header>
  );
}
