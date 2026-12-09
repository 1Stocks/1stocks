import { PageContainer } from "@/components/layout/page-container";
import { AssetIssuersPage } from "@/features/markets";

export default function AssetIssuersRoute({ params }: { params: Promise<{ assetId: string }> }) {
  return (
    <PageContainer>
      <AssetIssuersPage params={params} />
    </PageContainer>
  );
}
