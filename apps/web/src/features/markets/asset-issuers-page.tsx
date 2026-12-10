import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BackLink } from "@/components/common/back-link";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { ExternalLink } from "@/components/common/external-link";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { PageHeader } from "@/components/common/page-header";
import { WalletAddress } from "@/components/common/wallet-address";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  catalog,
  catalogAvailability,
  catalogDeployments,
  issuers,
} from "@1stocks/asset-catalog/catalog";
import { issuerJurisdictionPolicy } from "@1stocks/asset-catalog/issuer-policies";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";

type Availability = ReturnType<typeof catalogAvailability>;
type MarketsCopy = Awaited<ReturnType<typeof getTranslations<"markets">>>;

function availabilityLabel(status: Availability, t: MarketsCopy) {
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
  const supported = findSupportedStock(item.ticker);
  const buyStock = supported?.catalogId === item.id ? supported : undefined;

  return (
    <div className="grid max-w-4xl gap-4">
      <BackLink href="/markets">{t("back")}</BackLink>
      <PageHeader
        title={`${item.name} (${item.ticker})`}
        description={t("catalogNote")}
        actions={
          buyStock ? (
            <Button
              nativeButton={false}
              render={<Link href={`/stocks/${buyStock.symbol.toLowerCase()}`} />}
            >
              {t("openApplePreview")}
            </Button>
          ) : null
        }
      />
      {Object.entries(issuers).map(([id, issuer]) => {
        const products = item.products.filter((product) => product.issuer === id);
        return (
          <Card key={id} className="border border-border">
            <CardHeader>
              <CardTitle>
                <h2 className="flex items-center gap-2">
                  <IssuerLogo issuer={issuer.name} />
                  {issuer.name}
                </h2>
              </CardTitle>
              <CardDescription>{issuer.legalEntity}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {products.length === 0 ? <p className="text-sm">{t("productMissing")}</p> : null}
              {products.map((product) => {
                const policy = issuerJurisdictionPolicy(product.issuer, "ID");
                return (
                  <div key={product.symbol} className="grid gap-3">
                    <DetailList>
                      <DetailRow
                        label={product.symbol}
                        value={availabilityLabel(catalogAvailability(product), t)}
                      />
                    </DetailList>
                    {policy.status === "RESTRICTED" ? (
                      <Alert variant="destructive">
                        <AlertDescription>
                          {t.rich("restricted", {
                            policy: (chunks) => (
                              <ExternalLink href={policy.source}>{chunks}</ExternalLink>
                            ),
                          })}
                        </AlertDescription>
                      </Alert>
                    ) : null}
                    {catalogDeployments(product).map((token) => (
                      <div key={token.id} className="grid gap-1 text-sm text-muted-foreground">
                        <p>{deploymentLine(token, t)}</p>
                        <WalletAddress address={token.address} />
                      </div>
                    ))}
                    <p className="text-xs text-muted-foreground">
                      {t.rich("verified", {
                        date: product.verifiedAt.slice(0, 10),
                        source: (chunks) => (
                          <ExternalLink href={product.source}>{chunks}</ExternalLink>
                        ),
                      })}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function deploymentLine(token: ReturnType<typeof catalogDeployments>[number], t: MarketsCopy) {
  const values = { network: token.network.label, standard: token.standard };
  const mainnet = token.network.environment === "mainnet";
  const quote = Boolean(token.quoteMode);
  if (mainnet && quote) return t("deploymentMainnetQuote", values);
  if (mainnet && !quote) return t("deploymentMainnetCatalog", values);
  if (!mainnet && quote) return t("deploymentQuote", values);
  return t("deploymentCatalog", values);
}
