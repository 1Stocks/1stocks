"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime, formatDecimalPoint, formatRupiah } from "@/lib/formatters";
import type { TradingProfile } from "@/types/trading-profile.types";

function historyStatus(
  status: TradingProfile["history"][number]["status"],
  t: ReturnType<typeof useTranslations<"buyStock">>,
) {
  switch (status) {
    case "filled":
      return t("trade.history.filled");
    case "pending":
      return t("trade.history.pending");
    case "failed":
      return t("trade.history.failed");
    default: {
      const unreachable: never = status;
      return unreachable;
    }
  }
}

export function ActivityTables({
  profile,
  pending = false,
}: {
  profile: TradingProfile;
  pending?: boolean;
}) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();

  return (
    <Tabs
      defaultValue="history"
      className="min-w-0 rounded-xl border border-border-card bg-card p-[19px]"
    >
      <TabsList variant="line">
        <TabsTrigger value="history">
          {t("trade.history.title")} {profile.history.length + (pending ? 1 : 0)}
        </TabsTrigger>
        <TabsTrigger value="holdings">
          {t("trade.holdings.title")} {profile.holdings.length}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="history" className="pt-3">
        {profile.history.length === 0 && !pending ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>{t("trade.history.emptyTitle")}</EmptyTitle>
              <EmptyDescription>{t("trade.history.emptyBody")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="bg-secondary text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.history.time")}
                  </TableHead>
                  <TableHead className="bg-secondary text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.history.pair")}
                  </TableHead>
                  <TableHead className="bg-secondary text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.history.side")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.history.price")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.history.quantity")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.history.total")}
                  </TableHead>
                  <TableHead className="bg-secondary text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.history.status")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pending ? (
                  <TableRow>
                    <TableCell className="font-mono text-[13.5px] tabular-nums">—</TableCell>
                    <TableCell>{profile.ticker}/IDR</TableCell>
                    <TableCell>{t("trade.buy")}</TableCell>
                    <TableCell>—</TableCell>
                    <TableCell>—</TableCell>
                    <TableCell>—</TableCell>
                    <TableCell>
                      <span className="inline-flex h-[23px] items-center rounded-md bg-secondary px-2 text-[11.5px] font-semibold text-info">
                        {t("trade.history.pending")}
                      </span>
                    </TableCell>
                  </TableRow>
                ) : null}
                {profile.history.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="bg-secondary font-mono text-[13.5px] leading-5 tabular-nums">
                      {formatDateTime(row.at, locale, {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </TableCell>
                    <TableCell className="bg-secondary text-[13.5px] font-semibold">
                      {row.ticker}/IDR
                    </TableCell>
                    <TableCell className="bg-secondary">
                      <span
                        className={
                          row.side === "sell"
                            ? "inline-flex rounded bg-destructive px-1.5 text-[13px] font-semibold text-sidebar"
                            : "text-[13px] font-semibold text-primary"
                        }
                      >
                        {row.side === "sell" ? t("trade.sell") : t("trade.buy")}
                      </span>
                    </TableCell>
                    <TableCell className="bg-secondary text-right font-mono text-[13.5px] leading-5 tabular-nums">
                      {formatRupiah(row.priceIdr, locale)}
                    </TableCell>
                    <TableCell className="bg-secondary text-right font-mono text-[13.5px] leading-5 tabular-nums">
                      {formatDecimalPoint(row.shares, locale)}
                    </TableCell>
                    <TableCell className="bg-secondary text-right font-mono text-[13.5px] leading-5 tabular-nums">
                      {formatRupiah(row.totalIdr, locale)}
                    </TableCell>
                    <TableCell className="bg-secondary">
                      <span
                        className={
                          row.status === "failed"
                            ? "inline-flex h-[23px] items-center rounded-md bg-alert-destructive px-2 text-[11.5px] font-semibold text-destructive"
                            : row.status === "pending"
                              ? "inline-flex h-[23px] items-center rounded-md bg-background px-2 text-[11.5px] font-semibold text-info"
                              : "inline-flex h-[23px] items-center rounded-md bg-alert-success px-2 text-[11.5px] font-semibold text-primary"
                        }
                      >
                        {historyStatus(row.status, t)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </TabsContent>
      <TabsContent value="holdings" className="pt-3">
        {profile.holdings.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>{t("trade.holdings.emptyTitle")}</EmptyTitle>
              <EmptyDescription>{t("trade.holdings.emptyBody")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="bg-secondary text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.holdings.token")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.holdings.shares")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.holdings.available")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.holdings.inEarn")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.holdings.average")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.holdings.current")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.holdings.value")}
                  </TableHead>
                  <TableHead className="bg-secondary text-right text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.holdings.pnl")}
                  </TableHead>
                  <TableHead className="bg-secondary text-[11.5px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
                    {t("trade.holdings.sellAction")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {profile.holdings.map((row) => {
                  const shares = Number(row.shares);
                  const cost = Number.isFinite(shares)
                    ? Math.round(shares * row.averagePriceIdr)
                    : null;
                  const pnl = cost === null ? null : row.valueIdr - cost;
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="text-[13.5px] font-semibold">{row.token}</TableCell>
                      <TableCell className="text-right font-mono text-[13.5px] leading-5 tabular-nums">
                        {formatDecimalPoint(row.shares, locale)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-[13.5px] leading-5 tabular-nums">
                        {formatDecimalPoint(row.shares, locale)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-[13.5px] leading-5 text-muted-foreground tabular-nums">
                        —
                      </TableCell>
                      <TableCell className="text-right font-mono text-[13.5px] leading-5 tabular-nums">
                        {formatRupiah(row.averagePriceIdr, locale)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-[13.5px] leading-5 tabular-nums">
                        {profile.referencePriceIdr === null
                          ? "—"
                          : formatRupiah(profile.referencePriceIdr, locale)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-[13.5px] leading-5 tabular-nums">
                        {formatRupiah(row.valueIdr, locale)}
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono text-[13.5px] leading-5 tabular-nums ${
                          pnl !== null && pnl < 0 ? "text-destructive" : "text-primary"
                        }`}
                      >
                        {pnl === null
                          ? "—"
                          : `${pnl > 0 ? "+" : pnl < 0 ? "-" : ""}${formatRupiah(Math.abs(pnl), locale)}`}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="h-[34px] rounded-[10px]"
                          nativeButton={false}
                          render={<Link href={`/stocks/${row.ticker.toLowerCase()}?side=sell`} />}
                        >
                          {t("trade.sell")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
