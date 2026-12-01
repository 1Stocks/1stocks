import { AssetIssuersPage } from "@/features/markets/asset-issuers-page";

export default function AssetIssuersRoute({ params }: { params: Promise<{ assetId: string }> }) {
  return <AssetIssuersPage params={params} />;
}
