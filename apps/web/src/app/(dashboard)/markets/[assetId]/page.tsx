import { AssetIssuersPage } from "@/features/markets";

export default function AssetIssuersRoute({ params }: { params: Promise<{ assetId: string }> }) {
  return <AssetIssuersPage params={params} />;
}
