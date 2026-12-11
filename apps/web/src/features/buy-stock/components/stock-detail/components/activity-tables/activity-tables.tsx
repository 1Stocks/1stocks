"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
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

export function ActivityTables({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();

  return (
    <Tabs defaultValue="history">
      <TabsList variant="line">
        <TabsTrigger value="history">
          {t("trade.history.title")} {profile.history.length}
        </TabsTrigger>
        <TabsTrigger value="holdings">
          {t("trade.holdings.title")} {profile.holdings.length}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="history" className="pt-3">
        {profile.history.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>{t("trade.history.emptyTitle")}</EmptyTitle>
              <EmptyDescription>{t("trade.history.emptyBody")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("trade.history.time")}</TableHead>
                <TableHead>{t("trade.history.pair")}</TableHead>
                <TableHead>{t("trade.history.side")}</TableHead>
                <TableHead>{t("trade.history.price")}</TableHead>
                <TableHead>{t("trade.history.quantity")}</TableHead>
                <TableHead>{t("trade.history.total")}</TableHead>
                <TableHead>{t("trade.history.status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profile.history.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-xs tabular-nums">
                    {formatDateTime(row.at, locale, {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell>{row.ticker}/IDR</TableCell>
                  <TableCell>{row.side === "sell" ? t("trade.sell") : t("trade.buy")}</TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {formatRupiah(row.priceIdr, locale)}
                  </TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {formatDecimalPoint(row.shares, locale)}
                  </TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {formatRupiah(row.totalIdr, locale)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.status === "failed"
                          ? "destructive"
                          : row.status === "pending"
                            ? "warning"
                            : "positive"
                      }
                    >
                      {historyStatus(row.status, t)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("trade.holdings.token")}</TableHead>
                <TableHead>{t("trade.holdings.shares")}</TableHead>
                <TableHead>{t("trade.holdings.average")}</TableHead>
                <TableHead>{t("trade.holdings.value")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profile.holdings.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.token}</TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {formatDecimalPoint(row.shares, locale)}
                  </TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {row.averagePriceIdr === null
                      ? t("trade.priceUnavailable")
                      : formatRupiah(row.averagePriceIdr, locale)}
                  </TableCell>
                  <TableCell className="font-mono tabular-nums">
                    {formatRupiah(row.valueIdr, locale)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TabsContent>
    </Tabs>
  );
}
