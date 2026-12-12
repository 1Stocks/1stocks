"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { MarketPriceSource } from "@/components/common/market-price-source";
import { MarketPriceValue } from "@/components/common/market-price-value";
import { useMarketPrices } from "@/hooks/use-market-prices";
import { StockLogo } from "@/components/common/stock-logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";
import type { TradingProfile } from "@/types/trading-profile.types";

export function PriceHeader({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const priceFor = useMarketPrices();
  const latest = priceFor(profile.ticker);
  const change = latest?.changePct ?? null;
  const idr = latest?.idr ?? null;
  const usd = latest?.usd ?? null;
  const positive = (change ?? 0) >= 0;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = profile.peers.filter(({ ticker, name }) =>
    `${ticker} ${name}`.toLowerCase().includes(query),
  );
  return (
    <header className="grid min-w-0 gap-3 sm:flex sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 items-center gap-3">
        <StockLogo
          symbol={profile.ticker}
          name={profile.displayName}
          src={profile.logoUrl}
          size={40}
          className="size-10 shrink-0 bg-secondary"
        />
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-1.5">
            <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">
              {profile.displayName}
            </h1>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    aria-label={t("trade.switcher")}
                  />
                }
              >
                <ChevronDown className="size-3.5" />
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="w-[min(340px,calc(100vw-2rem))] rounded-[14px] border border-border-card bg-card p-2.5 shadow-[0_20px_48px_rgb(0_0_0/0.65)]"
              >
                <Input
                  aria-label={t("trade.switcher")}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="mb-2"
                />
                <ul className="grid max-h-72 gap-1 overflow-y-auto">
                  {matches.map((peer) => {
                    const selected = peer.ticker === profile.ticker;
                    const price = priceFor(peer.ticker);
                    const peerChange = price?.changePct ?? null;
                    const up = (peerChange ?? 0) >= 0;
                    return (
                      <li key={peer.ticker}>
                        <Link
                          href={`/stocks/${encodeURIComponent(peer.ticker.toLowerCase())}`}
                          onClick={() => setOpen(false)}
                          className={`flex items-center justify-between gap-2.5 rounded-[10px] px-3 py-2 ${selected ? "bg-secondary" : "hover:bg-secondary/60"}`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <StockLogo symbol={peer.ticker} name={peer.name} size={28} />
                            <span className="grid min-w-0">
                              <span
                                className={`text-[13.5px] leading-4 font-bold ${selected ? "text-primary" : "text-foreground"}`}
                              >
                                {peer.ticker}
                              </span>
                              <span className="text-[11.5px] leading-[14px] text-muted-foreground">
                                {peer.name} · {t("trade.issuerCount", { count: peer.issuerCount })}
                              </span>
                            </span>
                          </span>
                          <span className="grid shrink-0 text-right">
                            <span className="text-[13px] leading-4 font-semibold text-foreground">
                              <MarketPriceValue price={price} />
                            </span>
                            {price && price.source !== "demo" && (
                              <span className="text-[10px] text-muted-foreground">
                                <MarketPriceSource price={price} />
                              </span>
                            )}
                            <span
                              className={`text-[11.5px] leading-[14px] font-medium ${up ? "text-success" : "text-destructive"}`}
                            >
                              {peerChange === null
                                ? ""
                                : `${up ? "+" : ""}${formatNumber(peerChange, locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </PopoverContent>
            </Popover>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground sm:text-sm">
            <span>
              {profile.ticker}/IDR{profile.issuers.length ? ` · ${t("trade.tokenShares")} ·` : ""}
            </span>
            {[...profile.issuers]
              .sort((a, b) => a.token.localeCompare(b.token))
              .map(({ token }) => (
                <span
                  key={token}
                  className="rounded-md border border-border bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground"
                >
                  {token}
                </span>
              ))}
          </div>
        </div>
      </div>
      <div className="grid shrink-0 sm:justify-items-end sm:text-end">
        <p
          data-reference-price={profile.ticker}
          aria-label={latest ? undefined : t("trade.priceUnavailable")}
          className="font-mono text-lg leading-6 font-semibold whitespace-nowrap text-foreground tabular-nums sm:font-display sm:text-[34px] sm:leading-[51px] sm:tracking-[-0.68px]"
        >
          <MarketPriceValue price={latest} />
        </p>
        <p className="flex items-center gap-1 font-mono text-[11px] leading-4 whitespace-nowrap tabular-nums sm:justify-end sm:gap-2 sm:text-[13.5px] sm:leading-[20.25px]">
          <span className="text-muted-foreground">
            {usd !== null && idr !== null && <MarketPriceValue price={latest} currency="USD" />}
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
        <p className="text-[11px] text-muted-foreground">
          {latest && latest.source !== "demo" && <MarketPriceSource price={latest} />}
        </p>
      </div>
    </header>
  );
}
