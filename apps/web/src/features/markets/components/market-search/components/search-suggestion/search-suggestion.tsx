"use client";

import { useRouter } from "next/navigation";
import { ExchangeLogo } from "@/components/common/exchange-logo";
import { StockLogo } from "@/components/common/stock-logo";
import { Button } from "@/components/ui/button";
import type { MarketStockItem } from "@/types/markets.types";

export function SearchSuggestion({ stock }: { stock: MarketStockItem }) {
  const router = useRouter();

  return (
    <li>
      <Button
        type="button"
        variant="ghost"
        className="flex h-[51px] w-full items-center justify-between gap-3 rounded-none px-3 text-left font-normal hover:bg-secondary"
        onClick={() => router.push(stock.href)}
      >
        <span className="flex min-w-0 items-center gap-2">
          <StockLogo
            symbol={stock.ticker}
            name={stock.name}
            src={stock.logoUrl}
            className="size-8"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm leading-4 text-foreground">{stock.name}</span>
            <span className="flex items-center gap-1 text-xs leading-[13px] text-muted-foreground">
              <ExchangeLogo code={stock.exchange} name={stock.exchange} size={12} />
              {stock.exchange}: {stock.ticker}
            </span>
          </span>
        </span>
      </Button>
    </li>
  );
}
