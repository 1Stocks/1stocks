"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ExchangeLogo } from "@/components/common/exchange-logo";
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
    <header className="flex min-w-0 items-center justify-between gap-2 sm:items-end sm:gap-6">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              className="h-auto min-w-0 shrink gap-2 px-0 py-0 hover:bg-transparent sm:gap-3"
              aria-label={t("trade.switcher")}
            />
          }
        >
          <StockLogo
            symbol={profile.ticker}
            name={profile.displayName}
            src={profile.logoUrl}
            size={40}
            className="size-8 bg-secondary sm:size-10"
          />
          <span className="grid min-w-0 text-left">
            <h1 className="truncate font-display text-base leading-5 font-semibold text-foreground sm:text-[28px] sm:leading-[42px] sm:tracking-[-0.28px]">
              {profile.displayName}
            </h1>
            <span className="flex min-w-0 items-center gap-1.5 text-xs leading-4 text-muted-foreground sm:text-[13.5px] sm:leading-[20.25px]">
              {profile.exchange ? (
                <ExchangeLogo code={profile.exchange} name={profile.exchange} size={14} />
              ) : null}
              <span className="truncate">{issuerLine}</span>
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
      <div className="grid shrink-0 justify-items-end text-end">
        <p className="font-mono text-lg leading-6 font-semibold whitespace-nowrap text-foreground tabular-nums sm:font-display sm:text-[34px] sm:leading-[51px] sm:tracking-[-0.68px]">
          {profile.referencePriceIdr === null
            ? t("trade.priceUnavailable")
            : formatRupiah(profile.referencePriceIdr, locale)}
        </p>
        <p className="flex items-center justify-end gap-1 font-mono text-[11px] leading-4 whitespace-nowrap tabular-nums sm:gap-2 sm:text-[13.5px] sm:leading-[20.25px]">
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
