"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { issuerJurisdictionPolicy } from "@1stocks/asset-catalog/issuer-policies";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { issuerProfiles } from "@1stocks/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import {
  useIssuerAnalysis,
  type IssuerAnalysisState,
} from "@/features/buy-stock/model/use-issuer-analysis";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDateTime } from "@/lib/formatters";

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

export function IssuerAnalysis({ amount, symbol }: { amount: string; symbol: string }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const analysis = useIssuerAnalysis(symbol);
  const state = analysis.state;
  const clock = { timeStyle: "medium" } as const;
  const catalogId = findSupportedStock(symbol)?.catalogId;

  async function load() {
    if (session.status !== "signed-in") return;
    const token = await session.getAccessToken();
    await analysis.request(amount, token);
  }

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
    <Card aria-label={t("analysis.label")}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{t("analysis.title")}</CardTitle>
        <CardDescription>{t("analysis.intro")}</CardDescription>
      </CardHeader>

      <CardContent className="grid gap-4">
        {typeof state === "object" ? (
          <>
            <ul className="m-0 grid gap-3 text-sm">
              {state.points.map((point, index) => (
                <li key={`${point.text}-${index}`}>
                  {point.text}
                  <span className="mt-1 block text-xs text-muted-foreground">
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
              {t("analysis.freshnessNote", { model: state.model, items: freshness })}
            </p>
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

        {session.status !== "signed-in" ? null : (
          <Button
            type="button"
            className="w-fit"
            disabled={state === "loading"}
            onClick={() => void load()}
          >
            {state === "loading" ? <Spinner /> : null}
            {actionLabel(state, t)}
          </Button>
        )}
      </CardContent>

      {session.status === "signed-in" ? null : (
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
