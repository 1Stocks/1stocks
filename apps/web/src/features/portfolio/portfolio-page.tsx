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
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";

export async function PortfolioPage() {
  const t = await getTranslations("portfolio");
  const demo = await getTranslations("demoBuy");
  const mockDevnet = mockDevnetEnabled();
  const assets = readDemoRegistry(process.env.SOLANA_DEMO_TOKEN_REGISTRY).flatMap((t) => {
    const symbol = t.displaySymbol;
    if (symbol !== "IDRX" && symbol !== "AAPLx" && symbol !== "AAPLon") return [];
    return [{ symbol, mint: t.mint, decimals: tokenRegistry[symbol].solanaMainnet.mint.decimals }];
  });
  return (
    <div className="grid gap-4.5">
      <PageHeader title={t("title")} />
      <div className="grid items-start gap-4.5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card className="border border-border" aria-labelledby="aset-saham">
          <CardHeader>
            <CardTitle>
              <h2 id="aset-saham">{mockDevnet ? demo("holdings") : t("officialTitle")}</h2>
            </CardTitle>
            {!mockDevnet && <CardDescription>{t("officialBody")}</CardDescription>}
          </CardHeader>
          <CardContent className="grid justify-items-start gap-3">
            {mockDevnet ? <MockDevnetHoldings /> : <OfficialHoldings symbol="AAPL" />}
            <Button nativeButton={false} render={<Link href="/markets" />}>
              {t("exploreMarkets")}
            </Button>
          </CardContent>
        </Card>
        <Card className="border border-border" aria-labelledby="dompet-portofolio">
          <CardHeader>
            <CardTitle>
              <h2 id="dompet-portofolio">{t("walletTitle")}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <PortfolioWallet mockDevnet={mockDevnet} />
          </CardContent>
        </Card>
      </div>
      {!mockDevnet && <DevnetHoldings assets={assets} />}
    </div>
  );
}
