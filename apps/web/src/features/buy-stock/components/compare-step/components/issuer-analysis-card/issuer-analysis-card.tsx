"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { issuerJurisdictionPolicy } from "@1stocks/asset-catalog/issuer-policies";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { issuerProfiles } from "@1stocks/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MascotStatus } from "@/components/common/mascot-status";
import {
  useIssuerAnalysis,
  type IssuerAnalysisState,
} from "@/features/buy-stock/model/use-issuer-analysis";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime } from "@/lib/formatters";
import type { QuoteSet } from "../../../../model/buy-types";

const documents: Record<string, string> = {
  "profile-AAPLx": issuerProfiles.AAPLx.documentUrl,
  "profile-AAPLon": issuerProfiles.AAPLon.documentUrl,
  "policy-xstocks": issuerJurisdictionPolicy("xstocks", "ID").source,
  "policy-ondo": issuerJurisdictionPolicy("ondo", "ID").source,
  "policy-bstocks": issuerJurisdictionPolicy("bstocks", "ID").source,
};

function evidenceLabel(id: string, t: ReturnType<typeof useTranslations<"buyStock">>) {
  switch (id) {
    case "quote-AAPLx":
      return t("analysis.sources.quoteAAPLx");
    case "quote-AAPLon":
      return t("analysis.sources.quoteAAPLon");
    case "profile-AAPLx":
      return t("analysis.sources.profileAAPLx");
    case "profile-AAPLon":
      return t("analysis.sources.profileAAPLon");
    case "catalog-xstocks":
      return t("analysis.sources.catalogXstocks");
    case "catalog-ondo":
      return t("analysis.sources.catalogOndo");
    case "catalog-bstocks":
      return t("analysis.sources.catalogBstocks");
    case "route-AAPLx":
      return t("analysis.sources.routeAAPLx");
    case "route-AAPLon":
      return t("analysis.sources.routeAAPLon");
    case "policy-xstocks":
      return t("analysis.sources.policyXstocks");
    case "policy-ondo":
      return t("analysis.sources.policyOndo");
    case "policy-bstocks":
      return t("analysis.sources.policyBstocks");
    case "eligibility":
      return t("analysis.sources.eligibility");
    default:
      return id.startsWith("multi:") ? id.slice(6).replace(":", " · ") : id;
  }
}

function actionLabel(
  state: IssuerAnalysisState,
  t: ReturnType<typeof useTranslations<"buyStock">>,
) {
  if (typeof state === "object") return t("analysis.refresh");
  switch (state) {
    case "loading":
      return t("analysis.loading");
    case "idle":
    case "error":
    case "session-expired":
    case "rate-limited":
      return t("analysis.request");
    default: {
      const unreachable: never = state;
      return unreachable;
    }
  }
}

export function IssuerAnalysis({ set, symbol }: { set: QuoteSet; symbol: string }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const [snapshot, setSnapshot] = useState(set);
  const { state, refresh, signedIn } = useIssuerAnalysis(symbol, snapshot);
  const isDemo = snapshot.data.source === "mock";
  const quoteChanged = snapshot.data.analysisProof !== set.data.analysisProof;
  const clock = { timeStyle: "medium" } as const;
  const catalogId = findSupportedStock(symbol)?.catalogId;

  const freshness =
    typeof state === "object"
      ? state.freshness
          .map((quote) =>
            t("analysis.freshnessItem", {
              label: evidenceLabel(quote.id, t),
              fetched: formatDateTime(quote.fetchedAt, locale, clock),
              expires: formatDateTime(quote.expiresAt, locale, clock),
            }),
          )
          .join(" · ")
      : "";

  return (
    <Card aria-label={t(isDemo ? "analysis.demoTitle" : "analysis.label")}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          {t(isDemo ? "analysis.demoTitle" : "analysis.title")}
        </CardTitle>
        <CardDescription>{t(isDemo ? "analysis.demoIntro" : "analysis.intro")}</CardDescription>
      </CardHeader>

      <CardContent className="grid gap-4">
        {typeof state === "object" ? (
          <>
            <ul className="m-0 grid gap-3 text-sm">
              {state.points.map((point, index) => (
                <li key={`${point.text}-${index}`}>
                  {point.text}
                  <span className="mt-1 block text-xs text-muted-foreground empty:hidden">
                    {point.evidence.map((id, evidenceIndex) => {
                      const source = state.issuerSources.find((item) => item.id === id);
                      return (
                        <span key={`${id}-${evidenceIndex}`}>
                          {evidenceIndex > 0 ? " · " : null}
                          {source ? (
                            <a
                              href={source.source}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary underline underline-offset-4"
                            >
                              {t("analysis.issuerSource", {
                                token: source.token,
                                date: source.reviewedAt,
                              })}
                            </a>
                          ) : (
                            <EvidenceLink
                              id={id}
                              catalogId={catalogId}
                              label={evidenceLabel(id, t)}
                            />
                          )}
                        </span>
                      );
                    })}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              {isDemo
                ? t("analysis.demoModel", { model: state.model })
                : t("analysis.freshnessNote", { model: state.model, items: freshness })}
            </p>
            {quoteChanged && (
              <p className="text-xs text-muted-foreground">
                {t("issuerComparison.currentSnapshot")}
              </p>
            )}
          </>
        ) : null}
        {state === "error" ? (
          <Alert variant="destructive">
            <AlertDescription>{t("analysis.unavailable")}</AlertDescription>
          </Alert>
        ) : null}
        {state === "session-expired" ? (
          <Alert variant="warning">
            <AlertDescription>{t("analysis.sessionExpired")}</AlertDescription>
          </Alert>
        ) : null}
        {state === "rate-limited" ? (
          <Alert variant="warning" role="status">
            <AlertDescription>{t("analysis.rateLimited")}</AlertDescription>
          </Alert>
        ) : null}

        {state === "loading" && (
          <div role="status" className="flex items-center gap-3 text-sm">
            <MascotStatus />
            {t("analysis.loading")}
          </div>
        )}
        {signedIn && state !== "loading" && (
          <Button
            type="button"
            className="w-fit"
            onClick={() => {
              if (quoteChanged) setSnapshot(set);
              else void refresh();
            }}
          >
            {actionLabel(state, t)}
          </Button>
        )}
      </CardContent>

      {!signedIn && (
        <CardFooter>
          <Alert variant="info" role="status" className="w-full">
            <AlertDescription>{t("analysis.signIn")}</AlertDescription>
          </Alert>
        </CardFooter>
      )}
    </Card>
  );
}

function EvidenceLink({
  id,
  catalogId,
  label,
}: {
  id: string;
  catalogId: string | undefined;
  label: string;
}) {
  const href = documents[id];
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="text-primary underline underline-offset-4"
      >
        {label}
      </a>
    );
  }
  if (
    (id === "catalog-xstocks" || id === "catalog-ondo" || id === "catalog-bstocks") &&
    catalogId
  ) {
    return (
      <Button
        variant="link"
        className="h-auto px-0"
        nativeButton={false}
        render={<Link href={`/markets/${catalogId}`} />}
      >
        {label}
      </Button>
    );
  }
  return label;
}
