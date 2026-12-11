"use client";

import { issuerProfiles, quotedStock, tokenRegistry } from "@1stocks/shared";
import { useTranslations } from "next-intl";
import { ExternalLink } from "@/components/common/external-link";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useActiveLocale } from "@/i18n/use-locale";
import type { QuoteSet } from "../../../../model/buy-types";
import { issuerField } from "../../../../model/issuer-copy";
import { findQuote, gapMessage } from "../../../../model/offer-logic";
import { offerText } from "../../../../model/offer-text";
import { formatCostPerShare } from "../../../../model/quote-format";
import { FeeBreakdown } from "../../../fee-breakdown";

const fields = ["instrument", "dividendTreatment", "restriction", "reviewRisk"] as const;
const appleBStocksProspectus =
  "https://www.adgm.com/globalassets/market-disclosure/content/prospectus/btech-holdings-prospectus---28-july---apple-bstocks_07_28_2026_11-44-18.pdf";

export function IssuerTermsTable({ set }: { set: QuoteSet }) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();
  const columns = quotedStock.issuerTokens.map((token) => {
    const candidate = set.data.selection.candidates.find((entry) => entry.token === token);
    const quotable = candidate?.status === "quotable" ? candidate : undefined;
    return {
      token,
      documentUrl: token === "AAPLB" ? appleBStocksProspectus : issuerProfiles[token].documentUrl,
      evaluation: quotable,
      quote: quotable ? findQuote(set, quotable.quoteId, token) : undefined,
    };
  });
  const labels = {
    instrument: t("instrument"),
    dividendTreatment: t("dividend"),
    restriction: t("terms"),
    reviewRisk: t("riskTitle"),
  } as const;

  return (
    <Card aria-labelledby="issuer-terms" className="pb-0">
      <CardHeader>
        <CardTitle id="issuer-terms" className="text-lg font-semibold">
          {t("termsTitle")}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <span className="sr-only">{t("infoKind")}</span>
              </TableHead>
              {columns.map(({ token }) => (
                <TableHead key={token} className="px-4 py-4">
                  <span className="inline-flex items-center gap-4">
                    <IssuerLogo issuer={tokenRegistry[token].issuer} />
                    <span>
                      {token}
                      <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                        {tokenRegistry[token].issuer}
                      </span>
                    </span>
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {fields.map((field) => (
              <TableRow key={field}>
                <TableCell className="px-4 whitespace-normal text-muted-foreground">
                  {labels[field]}
                </TableCell>
                {columns.map(({ token }) => (
                  <TableCell key={token} className="px-4 py-4 whitespace-normal">
                    {issuerField(token, field, t)}
                  </TableCell>
                ))}
              </TableRow>
            ))}

            <TableRow>
              <TableCell className="px-4 whitespace-normal text-muted-foreground">
                {t("costBasis")}
              </TableCell>
              {columns.map(({ token, evaluation, quote }) => (
                <TableCell key={token} className="px-4 py-4 whitespace-normal">
                  {evaluation?.costPerShare ? (
                    <p>
                      {t("costPerShare", {
                        estimated: formatCostPerShare(evaluation.costPerShare.estimated, locale),
                        minimum: formatCostPerShare(
                          evaluation.costPerShare.atMinimumReceived,
                          locale,
                        ),
                      })}
                    </p>
                  ) : evaluation && evaluation.gaps.length > 0 ? (
                    <ul className="m-0 grid gap-1">
                      {evaluation.gaps.map((gap) => (
                        <li key={gap}>{offerText(gapMessage(gap), t, errors)}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>{quote ? t("costNeedsPeers") : t("offerUnavailable")}</p>
                  )}
                  {quote ? (
                    <Collapsible className="mt-2">
                      <CollapsibleTrigger className="text-sm text-primary">
                        {t("offerFees", { token })}
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <FeeBreakdown title={t("routeFees")} costs={quote.feeCosts} />
                        <FeeBreakdown title={t("networkFees")} costs={quote.gasCosts} />
                      </CollapsibleContent>
                    </Collapsible>
                  ) : null}
                </TableCell>
              ))}
            </TableRow>

            <TableRow>
              <TableCell className="px-4 whitespace-normal text-muted-foreground">
                {t("documents")}
              </TableCell>
              {columns.map(({ token, documentUrl }) => (
                <TableCell key={token} className="px-4 py-4 whitespace-normal">
                  <ExternalLink href={documentUrl}>
                    {t(token === "AAPLB" ? "prospectusLink" : "documentLink", { token })}
                  </ExternalLink>
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
