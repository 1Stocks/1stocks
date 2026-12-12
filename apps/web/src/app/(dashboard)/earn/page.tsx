import { PageContainer } from "@/components/layout/page-container";
import { EarnPage } from "@/features/earn";
import { earnStocks } from "@/features/earn/model/earn-stocks";
import { mockDevnetEnabled } from "@/server/mock-trading/devnet-config";

export default async function EarnRoute({
  searchParams,
}: {
  searchParams: Promise<{ symbol?: string | string[] }>;
}) {
  const { symbol } = await searchParams;
  return (
    <PageContainer>
      <EarnPage
        key={typeof symbol === "string" ? symbol : undefined}
        stocks={earnStocks}
        mockDevnet={mockDevnetEnabled()}
        initialSymbol={typeof symbol === "string" ? symbol : undefined}
      />
    </PageContainer>
  );
}
