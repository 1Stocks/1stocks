import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { MarketSearch } from "@/features/markets/components/market-search";
import { pageTitle, panel } from "@/components/layout/legacy-styles";
import { issuers, searchCatalog } from "@1stocks/asset-catalog/catalog";
import { supportedStocks } from "@1stocks/asset-catalog/supported-stocks";

export async function MarketsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; halaman?: string }>;
}) {
  const t = await getTranslations("markets");
  const { q, halaman } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const results = searchCatalog(query);
  const total = Math.max(1, Math.ceil(results.length / 25));
  const index = Math.min(total, Math.max(1, Number.parseInt(halaman ?? "", 10) || 1));
  const stocks = results.slice((index - 1) * 25, index * 25);
  const href = (page: number) =>
    `/markets?${new URLSearchParams({ q: query, halaman: String(page) })}`;
  const headingClass =
    "px-2.5 pt-1 pb-2 text-xs font-medium tracking-wider text-landing-muted uppercase";
  const secondaryColumn = "hidden text-right sm:table-cell";

  return (
    <div className="grid gap-[18px]">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-1">
          <h1 className={pageTitle}>{t("title")}</h1>
          <p className="text-sm text-landing-muted">{t("intro")}</p>
        </div>
        <MarketSearch
          key={query}
          id="pencarian-pasar"
          query={query}
          className="w-full sm:w-[300px]"
        />
      </header>
      <section aria-label={t("list")} className={panel}>
        {stocks.length > 0 ? (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr>
                <th scope="col" className={headingClass}>
                  {t("stock")}
                </th>
                <th scope="col" className={`${headingClass} ${secondaryColumn}`}>
                  {t("price")}
                </th>
                <th scope="col" className={`${headingClass} ${secondaryColumn}`}>
                  {t("change")}
                </th>
                <th scope="col" className={`${headingClass} hidden md:table-cell`}>
                  {t("chart")}
                </th>
                <th scope="col" className={`${headingClass} text-right`}>
                  {t("issuers")}
                </th>
              </tr>
            </thead>
            <tbody>
              {stocks.map((stock) => {
                const available = supportedStocks.some((item) => item.catalogId === stock.id);
                const issuerNames = [
                  ...new Set(stock.products.map((product) => issuers[product.issuer].name)),
                ].join(", ");
                const label = (
                  <>
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-avatar text-xs font-semibold text-landing-action"
                    >
                      {stock.name[0]}
                    </span>
                    <span>
                      {stock.name}{" "}
                      <span className="block text-xs text-landing-muted sm:ml-1 sm:inline">
                        {stock.ticker}
                      </span>
                    </span>
                  </>
                );
                return (
                  <tr key={stock.id} className="border-t border-solid border-landing-border">
                    <th scope="row" className="py-2.5 pr-2 text-[13px] font-semibold sm:px-2.5">
                      <Link
                        href={
                          available ? "/stocks/aapl" : `/markets/${encodeURIComponent(stock.id)}`
                        }
                        className="inline-flex min-h-9 items-center gap-2 hover:text-landing-accent"
                      >
                        {label}
                      </Link>
                    </th>
                    <td className={`${secondaryColumn} px-2.5 text-landing-muted`}>
                      <span aria-label={t("priceUnavailable")}>—</span>
                    </td>
                    <td className={`${secondaryColumn} px-2.5 text-landing-muted`}>
                      <span aria-label={t("changeUnavailable")}>—</span>
                    </td>
                    <td className="hidden px-2.5 md:table-cell">
                      {available && (
                        <figure className="m-0 w-fit">
                          <Image
                            src="/app-ui/market-apple-sparkline.svg"
                            alt=""
                            width={90}
                            height={28}
                            unoptimized
                          />
                          <figcaption className="text-[10px] text-landing-muted">
                            {t("illustration")}
                          </figcaption>
                        </figure>
                      )}
                    </td>
                    <td className="text-right sm:px-2.5">
                      <span
                        className={`inline-block rounded-md border border-solid px-2 py-0.5 text-xs ${
                          available
                            ? "border-issuer-ondo-border bg-issuer-ondo-bg text-landing-ondo"
                            : "border-landing-border bg-landing-badge text-landing-muted"
                        }`}
                      >
                        {issuerNames}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="grid min-h-36 content-center justify-items-center gap-2 text-center">
            <h2 className="max-w-full text-base font-semibold wrap-anywhere">
              {t("noResults", { query })}
            </h2>
            <p className="text-sm text-landing-muted">{t("tryApple")}</p>
            <Link
              href="/markets"
              className="mt-2 text-sm font-medium text-landing-accent hover:underline"
            >
              {t("showAll")}
            </Link>
          </div>
        )}
      </section>
      {total > 1 && (
        <nav aria-label={t("pages")} className="flex gap-4 text-sm">
          {index > 1 && (
            <Link href={href(index - 1)} className="text-landing-accent">
              {t("previous")}
            </Link>
          )}
          <span>{t("pageStatus", { index, total })}</span>
          {index < total && (
            <Link href={href(index + 1)} className="text-landing-accent">
              {t("next")}
            </Link>
          )}
        </nav>
      )}
      <p className="text-xs text-landing-muted">{t("footnote")}</p>
    </div>
  );
}
