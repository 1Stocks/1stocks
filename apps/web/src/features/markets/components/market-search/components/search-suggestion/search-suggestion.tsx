"use client";

import { useRouter } from "next/navigation";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { MarketStockItem } from "@/types/markets.types";

export function SearchSuggestion({ stock }: { stock: MarketStockItem }) {
  const router = useRouter();
  const locale = useActiveLocale();
  const change = stock.change24hPct;
  const up = (change ?? 0) >= 0;

  return (
    <li>
      <button
        type="button"
        className="flex h-[51px] w-full items-center justify-between gap-3 px-3 text-left hover:bg-[#161B15]"
        onClick={() => router.push(stock.href)}
      >
        <span className="min-w-0">
          <span className="block truncate text-sm leading-4 text-[#EAEFED]">{stock.name}</span>
          <span className="block text-xs leading-[13px] text-[#8A948D]">
            {stock.exchange}: {stock.ticker}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-sm leading-[15px] text-[#EAEFED]">
            {stock.priceIdr === null ? "—" : formatRupiah(stock.priceIdr, locale)}
          </span>
          {change !== null ? (
            <span
              className={cn(
                "block text-xs leading-[13px]",
                up ? "text-[#2BD08F]" : "text-[#FF3B30]",
              )}
            >
              {up ? "+" : "−"}
              {formatNumber(Math.abs(change), locale, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              %
            </span>
          ) : null}
        </span>
      </button>
    </li>
  );
}
