import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { StockLogo } from "@/components/common/stock-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MarketSearch } from "@/features/markets/components/market-search";
import { issuers, searchCatalog } from "@1stocks/asset-catalog/catalog";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";

type CatalogEntry = ReturnType<typeof searchCatalog>[number];

function stockDestination(stock: CatalogEntry) {
  const supported = findSupportedStock(stock.ticker);
  if (supported?.catalogId === stock.id) {
    return { href: `/stocks/${supported.symbol.toLowerCase()}`, available: true };
  }
  return { href: `/markets/${encodeURIComponent(stock.id)}`, available: false };
}

function IssuerBadges({ stock }: { stock: CatalogEntry }) {
  const ids = [...new Set(stock.products.map((product) => product.issuer))];
  return (
    <span className="inline-flex flex-wrap justify-end gap-1">
      {ids.map((id) => (
        <Badge key={id} variant={id === "ondo" ? "issuer-ondo" : "default"}>
          {issuers[id].name}
        </Badge>
      ))}
    </span>
  );
}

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
  const pageHref = (page: number) =>
    `/markets?${new URLSearchParams({ q: query, halaman: String(page) })}`;
  const head = "text-xs font-medium tracking-wider text-muted-foreground uppercase";

  return (
    <div className="grid gap-4.5">
      <PageHeader
        className="[&>div:last-child]:w-full sm:[&>div:last-child]:w-75"
        title={t("title")}
        description={t("intro")}
        actions={<MarketSearch key={query} id="pencarian-pasar" query={query} className="w-full" />}
      />
      <section aria-label={t("list")}>
        <Card className="border border-border">
          <CardContent>
            {stocks.length > 0 ? (
              <>
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className={head}>{t("stock")}</TableHead>
                        <TableHead className={`${head} text-right`}>{t("price")}</TableHead>
                        <TableHead className={`${head} text-right`}>{t("change")}</TableHead>
                        <TableHead className={head}>{t("chart")}</TableHead>
                        <TableHead className={`${head} text-right`}>{t("issuers")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stocks.map((stock) => {
                        const { href, available } = stockDestination(stock);
                        return (
                          <TableRow key={stock.id}>
                            <TableCell>
                              <Link
                                href={href}
                                className="inline-flex min-h-9 items-center gap-2 hover:text-primary"
                              >
                                <StockLogo symbol={stock.ticker} />
                                <span>
                                  <span className="font-medium">{stock.name}</span>{" "}
                                  <span className="text-xs text-muted-foreground">
                                    {stock.ticker}
                                  </span>
                                </span>
                              </Link>
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              <span aria-label={t("priceUnavailable")}>—</span>
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              <span aria-label={t("changeUnavailable")}>—</span>
                            </TableCell>
                            <TableCell>
                              {available ? (
                                <figure className="m-0 w-fit">
                                  <Image
                                    src="/app-ui/market-apple-sparkline.svg"
                                    alt=""
                                    width={90}
                                    height={28}
                                    unoptimized
                                  />
                                  <figcaption className="text-xs text-muted-foreground">
                                    {t("illustration")}
                                  </figcaption>
                                </figure>
                              ) : null}
                            </TableCell>
                            <TableCell className="text-right">
                              <IssuerBadges stock={stock} />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
                <ItemGroup className="md:hidden">
                  {stocks.map((stock) => {
                    const { href } = stockDestination(stock);
                    return (
                      <Item
                        key={stock.id}
                        variant="outline"
                        role="listitem"
                        render={<Link href={href} />}
                      >
                        <ItemMedia>
                          <StockLogo symbol={stock.ticker} />
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>{stock.name}</ItemTitle>
                          <ItemDescription>{stock.ticker}</ItemDescription>
                        </ItemContent>
                        <IssuerBadges stock={stock} />
                      </Item>
                    );
                  })}
                </ItemGroup>
              </>
            ) : (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyTitle>
                    <h2 className="wrap-anywhere">{t("noResults", { query })}</h2>
                  </EmptyTitle>
                  <EmptyDescription>{t("tryApple")}</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button variant="link" nativeButton={false} render={<Link href="/markets" />}>
                    {t("showAll")}
                  </Button>
                </EmptyContent>
              </Empty>
            )}
          </CardContent>
        </Card>
      </section>
      {total > 1 ? (
        <Pagination aria-label={t("pages")} className="mx-0 justify-start">
          <PaginationContent>
            {index > 1 ? (
              <PaginationItem>
                <PaginationPrevious
                  href={pageHref(index - 1)}
                  text={t("previous")}
                  aria-label={t("previous")}
                />
              </PaginationItem>
            ) : null}
            <PaginationItem>
              <span className="px-2 text-sm">{t("pageStatus", { index, total })}</span>
            </PaginationItem>
            {index < total ? (
              <PaginationItem>
                <PaginationNext
                  href={pageHref(index + 1)}
                  text={t("next")}
                  aria-label={t("next")}
                />
              </PaginationItem>
            ) : null}
          </PaginationContent>
        </Pagination>
      ) : null}
      <p className="text-xs text-muted-foreground">{t("footnote")}</p>
    </div>
  );
}
