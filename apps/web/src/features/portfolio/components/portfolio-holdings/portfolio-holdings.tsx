"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StockLogo } from "@/components/common/stock-logo";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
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

type Holding = { token: string; quantity: ReactNode; value: number };

export function PortfolioHoldings({ holdings, idrx }: { holdings: Holding[]; idrx: boolean }) {
  const t = useTranslations("product");
  const p = useTranslations("portfolio");
  const nav = useTranslations("navigation");
  const locale = useActiveLocale();
  const total = holdings.reduce((sum, holding) => sum + holding.value, 0);
  const valueLabel = (value: number) =>
    `${formatNumber(value, locale, { maximumFractionDigits: 2 })} ${idrx ? "IDRX" : "IDR"}`;

  return (
    <div className="grid w-full min-w-0 gap-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("stock")}</TableHead>
            <TableHead>{idrx ? t("quantity") : p("shares")}</TableHead>
            <TableHead>{idrx ? t("idrxValue") : p("valueIdr")}</TableHead>
            <TableHead>{t("allocation")}</TableHead>
            <TableHead className="text-right">{p("actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {holdings.map(({ token, quantity, value }) => (
            <TableRow key={token}>
              <TableCell>
                <Link href="/stocks/aapl" className="flex items-center gap-2 hover:text-primary">
                  <StockLogo symbol="AAPL" name="Apple" size={28} />
                  <span className="grid">
                    <strong>Apple</strong>
                    <span className="text-xs text-muted-foreground">{token}</span>
                  </span>
                </Link>
              </TableCell>
              <TableCell className="font-mono">{quantity}</TableCell>
              <TableCell className="font-mono">{valueLabel(value)}</TableCell>
              <TableCell className="font-mono">
                {formatNumber(total > 0 ? (value / total) * 100 : 0, locale, {
                  maximumFractionDigits: 1,
                })}
                %
              </TableCell>
              <TableCell className="text-right">
                <div className="inline-flex gap-1.5">
                  <Button nativeButton={false} size="xs" render={<Link href="/stocks/aapl" />}>
                    {p("buy")}
                  </Button>
                  <Button
                    nativeButton={false}
                    size="xs"
                    variant="outline"
                    render={<Link href="/stocks/aapl?side=sell" />}
                  >
                    {p("sell")}
                  </Button>
                  <Button
                    nativeButton={false}
                    size="xs"
                    variant="outline"
                    render={<Link href="/earn?symbol=AAPL" />}
                  >
                    {nav("earn")}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
