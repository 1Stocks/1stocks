import { readDemoRegistry } from "@1stocks/asset-catalog/demo";
import { tokenRegistry } from "@1stocks/shared";
import { DevnetHoldings } from "./components/devnet-holdings/devnet-holdings";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PortfolioWallet } from "@/features/account/components/account-details";
import { OfficialHoldings } from "./components/official-holdings";
import { MockDevnetHoldings } from "./components/mock-devnet-holdings";
import { PortfolioValue } from "./components/portfolio-value";
import { LedgerHoldings } from "./components/ledger-holdings";
import { dashboardDataSource } from "@/server/dashboard-data-source";

export async function PortfolioPage() {
  const t = await getTranslations("portfolio");
  const funding = await getTranslations("depositWithdraw");
  const history = await getTranslations("history");
  const demo = await getTranslations("demoBuy");
  const source = dashboardDataSource();
  const assets = source === "preview" ? legacyAssets() : [];
  const holdings = {
    "mock-devnet": { title: demo("holdings"), content: <MockDevnetHoldings /> },
    ledger: { title: t("ledgerTitle"), content: <LedgerHoldings /> },
    preview: { title: t("officialTitle"), content: <OfficialHoldings symbol="AAPL" /> },
  }[source];
  return (
    <div className="grid gap-4.5">
      <PageHeader title={t("title")} />
      {source !== "preview" && <PortfolioValue source={source} />}
      <div className="flex flex-wrap gap-2">
        <Button nativeButton={false} render={<Link href="/deposit" />}>
          {funding("depositTitle")}
        </Button>
        <Button nativeButton={false} variant="outline" render={<Link href="/withdraw" />}>
          {funding("withdrawTitle")}
        </Button>
        <Button nativeButton={false} variant="outline" render={<Link href="/history" />}>
          {history("title")}
        </Button>
      </div>
      <div
        className={
          source === "preview"
            ? "grid items-start gap-4.5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]"
            : "grid gap-4.5"
        }
      >
        <Card
          className="border border-border bg-(image:--product-glow)"
          aria-labelledby="aset-saham"
        >
          <CardHeader>
            <CardTitle>
              <h2 id="aset-saham">{holdings.title}</h2>
            </CardTitle>
            {source === "preview" && <CardDescription>{t("officialBody")}</CardDescription>}
          </CardHeader>
          <CardContent className="grid justify-items-start gap-3">
            {holdings.content}
            <Button nativeButton={false} render={<Link href="/markets" />}>
              {t("exploreMarkets")}
            </Button>
          </CardContent>
        </Card>
        {source === "preview" && (
          <Card className="border border-border" aria-labelledby="dompet-portofolio">
            <CardHeader>
              <CardTitle>
                <h2 id="dompet-portofolio">{t("walletTitle")}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PortfolioWallet />
            </CardContent>
          </Card>
        )}
      </div>
      {source === "preview" && <DevnetHoldings assets={assets} />}
    </div>
  );
}

function legacyAssets() {
  return readDemoRegistry(process.env.SOLANA_DEMO_TOKEN_REGISTRY).flatMap((asset) => {
    const symbol = asset.displaySymbol;
    if (symbol !== "IDRX" && symbol !== "AAPLx" && symbol !== "AAPLon") return [];
    return [
      { symbol, mint: asset.mint, decimals: tokenRegistry[symbol].solanaMainnet.mint.decimals },
    ];
  });
}
