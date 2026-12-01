import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  catalog,
  catalogAvailability,
  catalogDeployments,
  issuers,
} from "@1stocks/asset-catalog/catalog";
import { issuerJurisdictionPolicy } from "@1stocks/asset-catalog/issuer-policies";
import { supportedStocks } from "@1stocks/asset-catalog/supported-stocks";
import { pageTitle, panel } from "@/components/layout/legacy-styles";

type Availability = ReturnType<typeof catalogAvailability>;

function availabilityLabel(
  status: Availability,
  t: Awaited<ReturnType<typeof getTranslations<"markets">>>,
) {
  switch (status) {
    case "restricted":
      return t("availability.restricted");
    case "stale":
      return t("availability.stale");
    case "unsupported-chain":
      return t("availability.unsupportedChain");
    case "quote-only":
      return t("availability.quoteOnly");
    case "catalog-only":
      return t("availability.catalogOnly");
    default: {
      const unreachable: never = status;
      return unreachable;
    }
  }
}

export async function AssetIssuersPage({ params }: { params: Promise<{ assetId: string }> }) {
  const t = await getTranslations("markets");
  const { assetId } = await params;
  const item = catalog.find((entry) => entry.id === assetId);
  if (!item) notFound();
  return (
    <div className="grid max-w-4xl gap-4">
      <Link href="/markets" className="text-sm text-landing-accent">
        {t("back")}
      </Link>
      <h1 className={pageTitle}>
        {item.name} ({item.ticker})
      </h1>
      {supportedStocks.some((stock) => stock.catalogId === item.id) && (
        <Link href="/stocks/aapl" className="text-landing-accent">
          {t("openApplePreview")}
        </Link>
      )}
      <p className="text-sm text-landing-muted">{t("catalogNote")}</p>
      {Object.entries(issuers).map(([id, issuer]) => {
        const products = item.products.filter((product) => product.issuer === id);
        return (
          <section key={id} className={`${panel} grid gap-3`}>
            <h2 className="font-semibold">{issuer.name}</h2>
            <p className="text-sm text-landing-muted">{issuer.legalEntity}</p>
            {products.length === 0 && <p className="text-sm">{t("productMissing")}</p>}
            {products.map((product) => {
              const policy = issuerJurisdictionPolicy(product.issuer, "ID");
              return (
                <div key={product.symbol} className="grid gap-1 text-sm">
                  <p>
                    {product.symbol} · {availabilityLabel(catalogAvailability(product), t)}
                  </p>
                  {policy.status === "RESTRICTED" && (
                    <p>
                      {t.rich("restricted", {
                        policy: (chunks) => (
                          <a href={policy.source} className="text-landing-accent hover:underline">
                            {chunks}
                          </a>
                        ),
                      })}
                    </p>
                  )}
                  {catalogDeployments(product).map((token) => (
                    <div key={token.id} className="grid gap-1 text-landing-muted">
                      <p>{deploymentLine(token, t)}</p>
                      <code className="text-xs wrap-anywhere">{token.address}</code>
                    </div>
                  ))}
                  <p className="text-xs text-landing-muted">
                    {t.rich("verified", {
                      date: product.verifiedAt.slice(0, 10),
                      source: (chunks) => (
                        <a href={product.source} className="text-landing-accent hover:underline">
                          {chunks}
                        </a>
                      ),
                    })}
                  </p>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

function deploymentLine(
  token: ReturnType<typeof catalogDeployments>[number],
  t: Awaited<ReturnType<typeof getTranslations<"markets">>>,
) {
  const values = { network: token.network.label, standard: token.standard };
  const mainnet = token.network.environment === "mainnet";
  const quote = Boolean(token.quoteMode);
  if (mainnet && quote) return t("deploymentMainnetQuote", values);
  if (mainnet && !quote) return t("deploymentMainnetCatalog", values);
  if (!mainnet && quote) return t("deploymentQuote", values);
  return t("deploymentCatalog", values);
}
