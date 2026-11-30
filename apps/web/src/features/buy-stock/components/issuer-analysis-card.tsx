"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { issuerJurisdictionPolicy } from "@1stocks/asset-catalog/issuer-policies";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { issuerProfiles } from "@1stocks/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useWalletSession } from "@/features/account/use-wallet-session";
import { useIssuerAnalysis } from "@/features/buy-stock/use-issuer-analysis";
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

export function IssuerAnalysis({ amount }: { amount: string }) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const analysis = useIssuerAnalysis("AAPL");
  const state = analysis.state;
  const clock = { timeStyle: "medium" } as const;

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
    <section
      className="grid justify-items-start gap-3 rounded-xl border border-solid border-landing-border bg-landing-card p-4"
      aria-label={t("analysis.label")}
    >
      <h2>{t("analysis.title")}</h2>
      <p className="text-sm text-landing-muted">{t("analysis.intro")}</p>
      {typeof state === "object" && (
        <>
          <ul className="m-0 grid gap-3 pl-5 text-sm">
            {state.points.map((point, index) => (
              <li key={index}>
                {point.text}
                <span className="mt-1 block text-xs text-landing-muted">
                  {point.evidence.map((id, i) => (
                    <span key={`${id}-${i}`}>
                      {i > 0 && " · "}
                      {documents[id] ? (
                        <a
                          href={documents[id]}
                          target="_blank"
                          rel="noreferrer"
                          className="text-landing-accent underline!"
                        >
                          {evidenceLabel(id, t)}
                        </a>
                      ) : id === "catalog-xstocks" ||
                        id === "catalog-ondo" ||
                        id === "catalog-bstocks" ? (
                        <Link
                          href={`/markets/${findSupportedStock("AAPL")?.catalogId}`}
                          className="text-landing-accent underline!"
                        >
                          {evidenceLabel(id, t)}
                        </Link>
                      ) : (
                        evidenceLabel(id, t)
                      )}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-landing-muted">
            {t("analysis.freshnessNote", { model: state.model, items: freshness })}
          </p>
        </>
      )}
      {state === "error" && (
        <p role="alert" className="text-sm">
          {t("analysis.unavailable")}
        </p>
      )}
      {state === "session-expired" && (
        <p role="alert" className="text-sm">
          {t("analysis.sessionExpired")}
        </p>
      )}
      {state === "rate-limited" && (
        <p role="status" className="text-sm">
          {t("analysis.rateLimited")}
        </p>
      )}
      {session.status !== "signed-in" ? (
        <Alert variant="info" role="status">
          <AlertDescription>{t("analysis.signIn")}</AlertDescription>
        </Alert>
      ) : (
        <button
          type="button"
          disabled={state === "loading"}
          onClick={load}
          className="rounded-lg border border-solid border-landing-border bg-landing-badge px-3 py-2 text-sm text-landing-accent!"
        >
          {state === "loading"
            ? t("analysis.loading")
            : typeof state === "object"
              ? t("analysis.refresh")
              : t("analysis.request")}
        </button>
      )}
    </section>
  );
}
