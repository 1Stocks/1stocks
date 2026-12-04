"use client";

import Link from "next/link";
import { ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { SparklineSvg } from "@/components/common/sparkline-svg";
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
import { cn } from "@/lib/utils";
import type { MarketSortDir, MarketSortField, MarketStockItem } from "@/types/markets.types";

function SortHeaderButton({
  label,
  field,
  activeField,
  align = "left",
  onSort,
}: {
  label: string;
  field: MarketSortField;
  activeField: MarketSortField;
  align?: "left" | "right";
  onSort: (field: MarketSortField) => void;
}) {
  const active = activeField === field;
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => onSort(field)}
      className={cn(
        "h-auto gap-1 px-0 text-xs font-medium tracking-wider uppercase hover:bg-transparent hover:text-foreground",
        align === "right" && "ml-auto",
        active ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <span>{label}</span>
      <ArrowUpDown className="size-3 opacity-60" />
    </Button>
  );
}

export function MarketTable({
  items,
  total,
  page,
  pageSize,
  query,
  sort,
  onSort,
  onPageChange,
  onResetFilters,
}: {
  items: MarketStockItem[];
  total: number;
  page: number;
  pageSize: number;
  query: string;
  sort: MarketSortField;
  dir: MarketSortDir;
  onSort: (field: MarketSortField) => void;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}) {
  const t = useTranslations("markets");
  const locale = useActiveLocale();

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(total, page * pageSize);

  return (
    <Card className="border border-border bg-card/90">
      <CardContent className="pt-2">
        {items.length > 0 ? (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/70 hover:bg-transparent">
                    <TableHead>
                      <SortHeaderButton
                        label={t("stock")}
                        field="name"
                        activeField={sort}
                        onSort={onSort}
                      />
                    </TableHead>
                    <TableHead className="text-right">
                      <SortHeaderButton
                        label={t("price")}
                        field="price"
                        activeField={sort}
                        align="right"
                        onSort={onSort}
                      />
                    </TableHead>
                    <TableHead className="text-right">
                      <SortHeaderButton
                        label={t("change")}
                        field="change"
                        activeField={sort}
                        align="right"
                        onSort={onSort}
                      />
                    </TableHead>
                    <TableHead className="text-right">
                      <SortHeaderButton
                        label={t("marketCap")}
                        field="marketCap"
                        activeField={sort}
                        align="right"
                        onSort={onSort}
                      />
                    </TableHead>
                    <TableHead className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      {t("sevenDays")}
                    </TableHead>
                    <TableHead className="text-right text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      {t("actions")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((stock) => {
                    const isPositive = (stock.change24hPct ?? 0) >= 0;
                    return (
                      <TableRow key={stock.id} className="border-border/60">
                        <TableCell>
                          <Link
                            href={stock.href}
                            className="inline-flex min-h-10 items-center gap-3 hover:text-primary"
                          >
                            <StockLogo symbol={stock.ticker} className="size-9" />
                            <div className="grid">
                              <span className="font-medium text-foreground">{stock.name}</span>
                              <span className="text-xs text-muted-foreground">
                                {stock.ticker} · {stock.exchange}
                              </span>
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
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
                        <TableCell className="text-right font-medium tabular-nums">
                          {stock.change24hPct !== null ? (
                            <span className={isPositive ? "text-primary" : "text-destructive"}>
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
                        <TableCell className="text-right">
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
                              {t("comingSoonBadge")}
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <ItemGroup className="gap-2.5 md:hidden">
              {items.map((stock) => (
                <Item
                  key={stock.id}
                  variant="outline"
                  role="listitem"
                  render={<Link href={stock.href} />}
                >
                  <ItemMedia>
                    <StockLogo symbol={stock.ticker} />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{stock.name}</ItemTitle>
                    <ItemDescription>
                      {stock.ticker} · {stock.exchange} · {stock.marketCapLabel}
                    </ItemDescription>
                  </ItemContent>
                  {stock.available ? (
                    <Badge variant="brand">{t("buyAction")}</Badge>
                  ) : (
                    <Badge variant="outline">{t("comingSoonBadge")}</Badge>
                  )}
                </Item>
              ))}
            </ItemGroup>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs text-muted-foreground">
              <span>{t("showingRange", { start: startItem, end: endItem, total })}</span>
              {totalPages > 1 ? (
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-8"
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                    aria-label={t("previous")}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                    <Button
                      key={p}
                      type="button"
                      variant={p === page ? "outline" : "ghost"}
                      size="sm"
                      className={cn(
                        "size-8 p-0 tabular-nums",
                        p === page && "border-primary text-foreground",
                      )}
                      aria-current={p === page ? "page" : undefined}
                      onClick={() => onPageChange(p)}
                    >
                      {p}
                    </Button>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-8"
                    disabled={page >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                    aria-label={t("next")}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              ) : null}
            </div>
          </>
        ) : (
          <Empty className="my-4 border border-border/70">
            <EmptyHeader>
              <EmptyTitle>
                <h2 className="wrap-anywhere">
                  {query ? t("noResults", { query }) : t("noFilteredResults")}
                </h2>
              </EmptyTitle>
              <EmptyDescription>{t("tryApple")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button type="button" variant="link" onClick={onResetFilters}>
                {t("showAll")}
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </CardContent>
    </Card>
  );
}
