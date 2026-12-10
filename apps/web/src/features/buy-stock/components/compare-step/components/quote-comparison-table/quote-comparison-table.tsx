"use client";

import { tokenRegistry, type IssuerToken } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { CountdownBadge } from "@/components/common/countdown-badge";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { StockLogo } from "@/components/common/stock-logo";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import type { Locale } from "@/i18n/config";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatAtomic, isCurrentQuote, type QuotedToken } from "../../../../model/quote-display";
import { explainExclusion, findQuote } from "../../../../model/offer-logic";
import { offerText } from "../../../../model/offer-text";
import { formatMinimum, formatQuantity, formatQuoteTime } from "../../../../model/quote-format";
import type { OfferMessage, QuoteSet } from "../../../../model/buy-types";

type ComparisonRow = {
  token: IssuerToken;
  issuer: string;
  quote?: QuotedToken;
  current: boolean;
  selected: boolean;
  buffer?: string;
  exclusion?: OfferMessage;
  missing: boolean;
};

function comparisonRows(set: QuoteSet, selected: QuotedToken | null, now: number, locale: Locale) {
  return set.data.selection.candidates.map((candidate): ComparisonRow => {
    const issuer = tokenRegistry[candidate.token].issuer;
    if (candidate.status === "excluded") {
      return {
        token: candidate.token,
        issuer,
        current: false,
        selected: false,
        exclusion: explainExclusion(candidate.reason),
        missing: false,
      };
    }
    const quote = findQuote(set, candidate.quoteId, candidate.token);
    if (!quote) {
      return { token: candidate.token, issuer, current: false, selected: false, missing: true };
    }
    return {
      token: candidate.token,
      issuer,
      quote,
      current: isCurrentQuote(quote, now),
      selected: selected?.token === quote.token,
      buffer: formatAtomic(String(candidate.receiveBufferBps), 2, locale),
      missing: false,
    };
  });
}

function Availability({ row }: { row: ComparisonRow }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  if (!row.quote) return null;
  if (!row.current) return <span className="text-destructive">{t("estimateExpired")}</span>;
  return (
    <span className="grid gap-1">
      <span className="flex flex-wrap items-center gap-2 text-primary">
        <CountdownBadge expiresAt={row.quote.expiresAt} />
        {t("validUntil", { time: formatQuoteTime(row.quote.expiresAt, locale) })}
      </span>
      {row.buffer ? (
        <span className="text-xs text-muted-foreground">
          {t("receiveBuffer", { percent: row.buffer })}
        </span>
      ) : null}
    </span>
  );
}

function QuoteTable({
  rows,
  selectedId,
  isRequesting,
  onSelect,
}: {
  rows: ComparisonRow[];
  selectedId: string;
  isRequesting: boolean;
  onSelect: (quoteId: string) => void;
}) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();
  return (
    <RadioGroup
      className="contents"
      value={selectedId}
      onValueChange={onSelect}
      aria-label={t("chooseToken")}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("columnToken")}</TableHead>
            <TableHead className="text-right">{t("estimatedReceived")}</TableHead>
            <TableHead className="text-right">{t("columnMinimum")}</TableHead>
            <TableHead>{t("columnAvailability")}</TableHead>
            <TableHead>
              <span className="sr-only">{t("chooseToken")}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.token} data-state={row.selected ? "selected" : undefined}>
              <TableCell className="whitespace-normal">
                {row.quote ? (
                  <Label htmlFor={`quote-${row.token}`} className="flex items-center gap-2">
                    <StockLogo symbol={row.token} name={row.token} size={24} className="size-6" />
                    <IssuerLogo issuer={row.issuer} />
                    <span className="grid gap-0.5">
                      <span className="font-medium">{row.token}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {row.issuer}
                      </span>
                    </span>
                  </Label>
                ) : (
                  <span className="flex items-center gap-2">
                    <StockLogo symbol={row.token} name={row.token} size={24} className="size-6" />
                    <IssuerLogo issuer={row.issuer} />
                    <span className="grid gap-0.5">
                      <span className="font-medium">{row.token}</span>
                      <span className="text-xs text-muted-foreground">{row.issuer}</span>
                    </span>
                  </span>
                )}
              </TableCell>
              {row.quote ? (
                <>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatQuantity(row.quote.output, locale)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatMinimum(row.quote, locale)}
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <Availability row={row} />
                  </TableCell>
                  <TableCell>
                    <RadioGroupItem
                      id={`quote-${row.token}`}
                      value={row.quote.quoteId}
                      disabled={!row.current || isRequesting}
                      aria-label={t("selectToken", { token: row.quote.token })}
                    />
                  </TableCell>
                </>
              ) : (
                <TableCell colSpan={4} className="text-end whitespace-normal text-destructive">
                  {row.exclusion ? offerText(row.exclusion, t, errors) : t("estimateUnavailable")}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </RadioGroup>
  );
}

function QuoteList({
  rows,
  selectedId,
  isRequesting,
  onSelect,
}: {
  rows: ComparisonRow[];
  selectedId: string;
  isRequesting: boolean;
  onSelect: (quoteId: string) => void;
}) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();
  return (
    <RadioGroup value={selectedId} onValueChange={onSelect} aria-label={t("chooseToken")}>
      <ItemGroup>
        {rows.map((row) =>
          row.quote ? (
            <Item key={row.token} variant="outline" render={<label />} className="items-start">
              <RadioGroupItem
                value={row.quote.quoteId}
                disabled={!row.current || isRequesting}
                aria-label={t("selectToken", { token: row.quote.token })}
              />
              <ItemContent>
                <ItemTitle className="whitespace-normal">
                  <StockLogo symbol={row.token} name={row.token} size={24} className="size-6" />
                  <IssuerLogo issuer={row.issuer} />
                  <span>
                    {row.token}{" "}
                    <span className="font-normal text-muted-foreground">{row.issuer}</span>
                  </span>
                </ItemTitle>
                <ItemDescription className="line-clamp-none font-mono tabular-nums">
                  {formatQuantity(row.quote.output, locale)}
                </ItemDescription>
                <p className="font-mono text-sm text-muted-foreground tabular-nums">
                  {t("columnMinimum")}: {formatMinimum(row.quote, locale)}
                </p>
                <Availability row={row} />
              </ItemContent>
            </Item>
          ) : (
            <Item key={row.token} variant="outline">
              <ItemContent>
                <ItemTitle>
                  <StockLogo symbol={row.token} name={row.token} size={24} className="size-6" />
                  <IssuerLogo issuer={row.issuer} />
                  <span>
                    {row.token}{" "}
                    <span className="font-normal text-muted-foreground">{row.issuer}</span>
                  </span>
                </ItemTitle>
                <ItemDescription className="line-clamp-none text-destructive">
                  {row.exclusion ? offerText(row.exclusion, t, errors) : t("estimateUnavailable")}
                </ItemDescription>
              </ItemContent>
            </Item>
          ),
        )}
      </ItemGroup>
    </RadioGroup>
  );
}

export function QuoteComparisonTable({
  set,
  selected,
  now,
  isRequesting,
  onSelect,
}: {
  set: QuoteSet;
  selected: QuotedToken | null;
  now: number;
  isRequesting: boolean;
  onSelect: (quoteId: string) => void;
}) {
  const locale = useActiveLocale();
  const rows = comparisonRows(set, selected, now, locale);
  const selectedId = selected?.quoteId ?? "";
  return (
    <>
      <div className="hidden md:block">
        <QuoteTable
          rows={rows}
          selectedId={selectedId}
          isRequesting={isRequesting}
          onSelect={onSelect}
        />
      </div>

      <div className="md:hidden">
        <QuoteList
          rows={rows}
          selectedId={selectedId}
          isRequesting={isRequesting}
          onSelect={onSelect}
        />
      </div>
    </>
  );
}
