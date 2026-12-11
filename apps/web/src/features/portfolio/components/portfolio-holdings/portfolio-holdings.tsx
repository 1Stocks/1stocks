"use client";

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
  const locale = useActiveLocale();
  const total = holdings.reduce((sum, holding) => sum + holding.value, 0);
  const valueLabel = (value: number) =>
    `${formatNumber(value, locale, { maximumFractionDigits: 2 })} ${idrx ? "IDRX" : "IDR"}`;

  return (
    <div className="grid w-full min-w-0 gap-4">
      <div className="grid gap-1">
        <p className="text-sm text-muted-foreground">{t("stockValue")}</p>
        <p className="font-serif text-4xl">{valueLabel(total)}</p>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("stock")}</TableHead>
            <TableHead>{idrx ? t("quantity") : p("shares")}</TableHead>
            <TableHead>{idrx ? t("idrxValue") : p("valueIdr")}</TableHead>
            <TableHead>{t("allocation")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {holdings.map(({ token, quantity, value }) => (
            <TableRow key={token}>
              <TableCell>
                <strong>Apple</strong>
                <span className="ml-1 text-muted-foreground"> · {token}</span>
              </TableCell>
              <TableCell className="font-mono">{quantity}</TableCell>
              <TableCell className="font-mono">{valueLabel(value)}</TableCell>
              <TableCell className="font-mono">
                {formatNumber(total > 0 ? (value / total) * 100 : 0, locale, {
                  maximumFractionDigits: 1,
                })}
                %
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
