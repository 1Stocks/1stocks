"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { SparklineSvg } from "@/components/common/sparkline-svg";
import { ExchangeLogo } from "@/components/common/exchange-logo";
import { StockLogo } from "@/components/common/stock-logo";
import { Badge } from "@/components/ui/badge";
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
import { formatNumber, formatRupiah } from "@/lib/formatters";
import styles from "../../markets.module.css";
import { cn } from "@/lib/utils";
import type { MarketSortDir, MarketSortField, MarketStockItem } from "@/types/markets.types";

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

export function MarketTable({
  items,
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
                    const isPositive = (stock.change24hPct ?? 0) >= 0;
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
                                {stock.demo && (
                                  <Badge variant="outline" className="h-4 px-1 text-[10px]">
                                    {t("demoBadge")}
                                  </Badge>
                                )}
                              </span>
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium tabular-nums">
                          {stock.priceIdr !== null ? (
                            formatRupiah(stock.priceIdr, locale)
                          ) : (
                            <span
                              className="text-muted-foreground"
                              aria-label={t("priceUnavailable")}
                            >
                              —
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium tabular-nums">
                          {stock.change24hPct !== null ? (
                            <span
                              className={cn(
                                "rounded-md px-1.5 py-0.5",
                                isPositive
                                  ? "bg-alert-success text-success"
                                  : "bg-alert-destructive text-destructive",
                              )}
                            >
                              {isPositive ? "+" : "-"}
                              {formatNumber(Math.abs(stock.change24hPct), locale, {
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
                            <SparklineSvg
                              values={stock.sparkline}
                              width={96}
                              height={28}
                              positive={isPositive}
                            />
                          ) : null}
                        </TableCell>
                        <TableCell className="pr-6 text-right">
                          {stock.available ? (
                            <div className="inline-flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                className="h-8 px-4 font-semibold"
                                nativeButton={false}
                                render={<Link href={stock.href} />}
                              >
                                {t("buyAction")}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 px-4"
                                nativeButton={false}
                                render={<Link href={`${stock.href}?side=sell`} />}
                              >
                                {t("sellAction")}
                              </Button>
                            </div>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-border text-muted-foreground"
                            >
                              {t("detailsAction")}
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <ItemGroup className={cn("gap-0 md:hidden", styles.rows)}>
              {items.map((stock) => (
                <Item
                  key={stock.id}
                  variant="default"
                  className="rounded-none border-0 border-b border-border/60 px-3 py-3.5 sm:px-4"
                  role="listitem"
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
                      {stock.demo && ` · ${t("demoBadge")}`}
                    </ItemDescription>
                  </ItemContent>
                  <div className="grid shrink-0 justify-items-end gap-1">
                    <span className="font-mono text-xs tabular-nums">
                      {stock.priceIdr === null ? "—" : formatRupiah(stock.priceIdr, locale)}
                    </span>
                    {stock.change24hPct !== null && (
                      <span
                        className={cn(
                          "font-mono text-xs tabular-nums",
                          stock.change24hPct < 0 ? "text-destructive" : "text-success",
                        )}
                      >
                        {stock.change24hPct >= 0 ? "+" : ""}
                        {formatNumber(stock.change24hPct, locale, { maximumFractionDigits: 2 })}%
                      </span>
                    )}
                  </div>
                </Item>
              ))}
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
