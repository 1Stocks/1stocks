import Link from "next/link";
import { notFound } from "next/navigation";
import {
  availabilityLabels,
  catalog,
  catalogAvailability,
  catalogDeployments,
  issuers,
} from "@1stocks/asset-catalog/catalog";
import { issuerJurisdictionPolicy } from "@1stocks/asset-catalog/issuer-policies";
import { supportedStocks } from "@1stocks/asset-catalog/supported-stocks";
import { pageTitle, panel } from "@/components/layout/legacy-styles";

export async function AssetIssuersPage({ params }: { params: Promise<{ assetId: string }> }) {
  const { assetId } = await params;
  const item = catalog.find((entry) => entry.id === assetId);
  if (!item) notFound();
  return (
    <div className="grid max-w-4xl gap-4">
      <Link href="/markets" className="text-sm text-landing-accent">
        ← Pasar
      </Link>
      <h1 className={pageTitle}>
        {item.name} ({item.ticker})
      </h1>
      {supportedStocks.some((stock) => stock.catalogId === item.id) && (
        <Link href="/stocks/aapl" className="text-landing-accent">
          Buka pratinjau Apple →
        </Link>
      )}
      <p className="text-sm text-landing-muted">
        Katalog resmi. Kelayakan pengguna, hak ekonomi dan likuiditas perlu diverifikasi sebelum
        penerbit dapat dibandingkan.
      </p>
      {Object.entries(issuers).map(([id, issuer]) => {
        const products = item.products.filter((product) => product.issuer === id);
        return (
          <section key={id} className={`${panel} grid gap-3`}>
            <h2 className="font-semibold">{issuer.name}</h2>
            <p className="text-sm text-landing-muted">{issuer.legalEntity}</p>
            {products.length === 0 && (
              <p className="text-sm">
                Produk belum tersedia dari penerbit ini di katalog terverifikasi.
              </p>
            )}
            {products.map((product) => {
              const policy = issuerJurisdictionPolicy(product.issuer, "ID");
              return (
                <div key={product.symbol} className="grid gap-1 text-sm">
                  <p>
                    {product.symbol} · {availabilityLabels[catalogAvailability(product)]}
                  </p>
                  {policy.status === "RESTRICTED" && (
                    <p>
                      Akses dibatasi untuk pengguna Indonesia.{" "}
                      <a href={policy.source} className="text-landing-accent hover:underline">
                        Kebijakan penerbit
                      </a>
                    </p>
                  )}
                  {catalogDeployments(product).map((token) => (
                    <div key={token.id} className="grid gap-1 text-landing-muted">
                      <p>
                        {token.network.label}
                        {token.network.environment === "mainnet" && " mainnet"} · {token.standard} ·{" "}
                        {token.quoteMode ? "Pratinjau kuotasi" : "Tercatat di katalog"}
                      </p>
                      <code className="text-xs wrap-anywhere">{token.address}</code>
                    </div>
                  ))}
                  <p className="text-xs text-landing-muted">
                    Diperiksa {product.verifiedAt.slice(0, 10)} ·{" "}
                    <a href={product.source} className="text-landing-accent hover:underline">
                      Sumber penerbit
                    </a>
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
