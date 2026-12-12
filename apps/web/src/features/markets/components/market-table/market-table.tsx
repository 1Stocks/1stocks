"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { MarketPriceSource } from "@/components/common/market-price-source";
import { MarketPriceValue } from "@/components/common/market-price-value";
import { ExchangeLogo } from "@/components/common/exchange-logo";
import { StockLogo } from "@/components/common/stock-logo";
import { SparklineSvg } from "@/components/common/sparkline-svg";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";
import styles from "../../markets.module.css";
import { cn } from "@/lib/utils";
import type {
  MarketSortDir,
  MarketSortField,
  MarketStockItem,
  MarketPrice,
} from "@/types/markets.types";

function SortHeaderButton({
  label,
  field,
  activeField,
  dir,
  align = "left",
  onSort,
}: {
  label: string;
  field: MarketSortField;
  activeField: MarketSortField | null;
  dir: MarketSortDir;
  align?: "left" | "right";
  onSort: (field: MarketSortField) => void;
}) {
  const active = activeField === field;
  const Icon = !active ? ArrowUpDown : dir === "desc" ? ArrowDown : ArrowUp;
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => onSort(field)}
      className={cn(
        "h-auto gap-1 px-0 text-xs font-medium tracking-wider uppercase hover:bg-transparent",
        align === "right" && "ml-auto",
        active ? "text-primary hover:text-primary" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <span>{label}</span>
      <Icon className={cn("size-3", !active && "opacity-60")} />
    </Button>
  );
}

function MarketActions({ stock }: { stock: MarketStockItem }) {
  const t = useTranslations("markets");

  return (
    <div className="inline-flex items-center justify-end gap-2">
      <Button
        size="sm"
        className="h-8 px-4 font-semibold"
        nativeButton={false}
        render={<Link href={stock.href} aria-label={`${t("buyAction")} ${stock.ticker}`} />}
      >
        {t("buyAction")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="h-8 px-4"
        nativeButton={false}
        render={
          <Link
            href={`${stock.href}?side=sell`}
            aria-label={`${t("sellAction")} ${stock.ticker}`}
          />
        }
      >
        {t("sellAction")}
      </Button>
    </div>
  );
}

function MarketTrend({ stock, compact = false }: { stock: MarketStockItem; compact?: boolean }) {
  const t = useTranslations("markets");
  const { sparkline, sparklineSource } = stock;
  if (sparkline.length < 2) return null;

  const positive = sparkline[sparkline.length - 1] >= sparkline[0];
  return (
    <span
      role="img"
      aria-label={t("sevenDayTrend", { ticker: stock.ticker })}
      title={sparklineSource === "prototype" ? t("prototypePrice") : "Twelve Data"}
    >
      <SparklineSvg
        values={sparkline}
        positive={positive}
        width={compact ? 68 : 96}
        height={compact ? 18 : 28}
      />
    </span>
  );
}

export function MarketTable({
  items,
  priceFor,
  total,
  sort,
  dir,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  onSort,
  onResetFilters,
}: {
  items: MarketStockItem[];
  priceFor: (symbol: string) => MarketPrice | null;
  total: number;
  sort: MarketSortField | null;
  dir: MarketSortDir;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  onSort: (field: MarketSortField) => void;
  onResetFilters: () => void;
}) {
  const t = useTranslations("markets");
  const locale = useActiveLocale();
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, onLoadMore]);

  return (
    <Card className="overflow-hidden rounded-2xl border border-border bg-card py-0">
      <CardContent className="p-0">
        {items.length > 0 ? (
          <>
            <div className="hidden md:block">
              <Table className="table-fixed">
                <TableHeader className="bg-secondary/55">
                  <TableRow className="border-border/70 hover:bg-transparent">
                    <TableHead className="w-[28%] pl-6">
                      <SortHeaderButton
                        label={t("stock")}
                        field="name"
                        activeField={sort}
                        dir={dir}
                        onSort={onSort}
                      />
                    </TableHead>
                    <TableHead className="w-[15%] text-right">
                      <SortHeaderButton
                        label={t("price")}
                        field="price"
                        activeField={sort}
                        dir={dir}
                        align="right"
                        onSort={onSort}
                      />
                    </TableHead>
                    <TableHead className="w-[11%] text-right">
                      <SortHeaderButton
                        label={t("change")}
                        field="change"
                        activeField={sort}
                        dir={dir}
                        align="right"
                        onSort={onSort}
                      />
                    </TableHead>
                    <TableHead className="w-[14%] text-right">
                      <SortHeaderButton
                        label={t("marketCap")}
                        field="marketCap"
                        activeField={sort}
                        dir={dir}
                        align="right"
                        onSort={onSort}
                      />
                    </TableHead>
                    <TableHead className="w-[14%] text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      {t("sevenDays")}
                    </TableHead>
                    <TableHead className="w-[18%] pr-6 text-right text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      {t("actions")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className={styles.rows}>
                  {items.map((stock) => {
                    const price = priceFor(stock.ticker);
                    const change = price?.changePct ?? null;
                    const isPositive = (change ?? 0) >= 0;
                    return (
                      <TableRow
                        key={stock.id}
                        className="border-border/60 transition-colors hover:bg-secondary/65"
                      >
                        <TableCell className="py-3.5 pl-6">
                          <Link
                            href={stock.href}
                            className="flex min-h-10 min-w-0 items-center gap-3 hover:text-primary"
                          >
                            <StockLogo
                              symbol={stock.ticker}
                              src={stock.demo ? null : stock.logoUrl}
                              size={36}
                              className="size-9 shrink-0"
                            />
                            <div className="grid min-w-0">
                              <span className="truncate font-medium text-foreground">
                                {stock.name}
                              </span>
                              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                {stock.ticker} <ExchangeLogo code={stock.exchange} size={12} />{" "}
                                {stock.exchange}
                              </span>
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell
                          className="text-right font-mono font-medium tabular-nums"
                          data-reference-price={stock.ticker}
                        >
                          {price ? (
                            <MarketPriceValue price={price} />
                          ) : (
                            <span
                              className="text-muted-foreground"
                              aria-label={t("priceUnavailable")}
                            >
                              —
                            </span>
                          )}
                          {price && price.source !== "demo" && (
                            <span className="mt-0.5 block font-sans text-[10px] font-normal text-muted-foreground">
                              <MarketPriceSource price={price} />
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium tabular-nums">
                          {change !== null ? (
                            <span
                              className={cn(
                                "rounded-md px-1.5 py-0.5",
                                isPositive
                                  ? "bg-alert-success text-success"
                                  : "bg-alert-destructive text-destructive",
                              )}
                            >
                              {isPositive ? "+" : "-"}
                              {formatNumber(Math.abs(change), locale, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                              %
                            </span>
                          ) : (
                            <span
                              className="text-muted-foreground"
                              aria-label={t("changeUnavailable")}
                            >
                              —
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm text-foreground tabular-nums">
                          {stock.marketCapLabel}
                        </TableCell>
                        <TableCell>
                          {stock.sparkline.length > 1 ? (
                            <MarketTrend stock={stock} />
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="pr-6 text-right">
                          <MarketActions stock={stock} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <ItemGroup className={cn("gap-0 md:hidden", styles.rows)}>
              {items.map((stock) => {
                const price = priceFor(stock.ticker);
                const change = price?.changePct ?? null;
                return (
                  <div key={stock.id} role="listitem" className="border-b border-border/60">
                    <Item
                      variant="default"
                      className="rounded-none border-0 px-3 py-3.5 sm:px-4"
                      render={<Link href={stock.href} />}
                    >
                      <ItemMedia>
                        <StockLogo symbol={stock.ticker} src={stock.demo ? null : stock.logoUrl} />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>{stock.name}</ItemTitle>
                        <ItemDescription>
                          {stock.ticker} <ExchangeLogo code={stock.exchange} size={12} />{" "}
                          {stock.exchange}
                        </ItemDescription>
                      </ItemContent>
                      <div className="grid shrink-0 justify-items-end gap-1">
                        <span className="font-mono text-xs tabular-nums">
                          <MarketPriceValue price={price} />
                        </span>
                        {price && price.source !== "demo" && (
                          <span className="text-[10px] text-muted-foreground">
                            <MarketPriceSource price={price} />
                          </span>
                        )}
                        {change !== null && (
                          <span
                            className={cn(
                              "font-mono text-xs tabular-nums",
                              change < 0 ? "text-destructive" : "text-success",
                            )}
                          >
                            {change >= 0 ? "+" : ""}
                            {formatNumber(change, locale, { maximumFractionDigits: 2 })}%
                          </span>
                        )}
                        <MarketTrend stock={stock} compact />
                      </div>
                    </Item>
                    <div className="flex justify-end px-3 pb-3 sm:px-4">
                      <MarketActions stock={stock} />
                    </div>
                  </div>
                );
              })}
            </ItemGroup>

            <div
              ref={sentinelRef}
              className="flex items-center justify-center gap-2 border-t border-border/60 py-5 text-xs text-muted-foreground"
            >
              {isFetchingNextPage ? (
                <span role="status">{t("loadingMore")}</span>
              ) : (
                <span>{t("showingTotal", { shown: items.length, total })}</span>
              )}
              {hasNextPage && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={onLoadMore}
                  disabled={isFetchingNextPage}
                >
                  {t("loadMore")}
                </Button>
              )}
            </div>
          </>
        ) : (
          <Empty className="my-10 border-0">
            <EmptyHeader>
              <Image
                src="/app-ui/mascot-empty.png"
                alt=""
                aria-hidden="true"
                width={80}
                height={80}
                className="mb-2 size-20 rounded-xl object-cover"
              />
              <EmptyTitle>
                <h2 className="text-base font-semibold text-foreground">{t("emptyTitle")}</h2>
              </EmptyTitle>
              <EmptyDescription className="max-w-md">{t("emptyDescription")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button type="button" variant="secondary" onClick={onResetFilters}>
                {t("resetSearch")}
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </CardContent>
    </Card>
  );
}
