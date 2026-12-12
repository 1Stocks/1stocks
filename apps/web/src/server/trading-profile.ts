import "server-only";

import { catalog, issuers } from "@1stocks/asset-catalog/catalog";
import { findSupportedStock } from "@1stocks/asset-catalog/supported-stocks";
import { issuerProfiles } from "@1stocks/shared";
import {
  activityFeed,
  holdingRows,
  tradeHistory,
} from "@/features/buy-stock/model/mocks/activity.mock";
import {
  stockSwitcher,
  tradingOverlay,
} from "@/features/buy-stock/model/mocks/trading-profile.mock";
import { readMockLiveActivityEnabled } from "@/features/buy-stock/model/live-activity-flag";
import { xstocksLogoForProducts } from "@/features/buy-stock/model/stock-logo-url";
import { isUsEquitySessionOpen } from "@/features/buy-stock/model/market-session";
import { stockMarketExchange, stockMarketMeta } from "@/mocks/markets.mock";
import type { TradingIssuer, TradingProfile } from "@/types/trading-profile.types";

const DEFAULT_MIN_ORDER_IDR = 50_000;
const documents: Record<string, { documentUrl: string } | undefined> = issuerProfiles;

export function findCatalogInstrument(symbol: string) {
  const ticker = symbol.trim().toUpperCase();
  if (!ticker) return undefined;
  return catalog.find((item) => item.ticker.toUpperCase() === ticker);
}

function issuerRows(
  instrument: NonNullable<ReturnType<typeof findCatalogInstrument>>,
): TradingIssuer[] {
  return instrument.products.map((product) => ({
    token: product.symbol,
    name: issuers[product.issuer].name,
    documentUrl: documents[product.symbol]?.documentUrl ?? null,
  }));
}

export function buildTradingProfile(symbol: string, now = new Date()): TradingProfile | null {
  const instrument = findCatalogInstrument(symbol);
  if (!instrument) return null;
  const overlay = tradingOverlay(instrument.ticker);
  const meta = stockMarketMeta(instrument.ticker);
  const quoteReady = Boolean(findSupportedStock(instrument.ticker));
  const referencePriceIdr = meta?.priceIdr ?? null;
  const referencePriceUsd = meta?.priceUsd ?? null;
  const rupiahPerUsd =
    referencePriceIdr !== null && referencePriceUsd !== null && referencePriceUsd > 0
      ? Math.round(referencePriceIdr / referencePriceUsd)
      : null;
  const exchange = stockMarketExchange(instrument.ticker);

  return {
    ticker: instrument.ticker,
    name: instrument.name,
    shortName: overlay?.shortName ?? instrument.name,
    displayName: overlay?.displayName ?? instrument.name,
    exchange,
    logoUrl: xstocksLogoForProducts(instrument.products),
    tradingViewSymbol:
      overlay?.tradingViewSymbol ?? (exchange ? `${exchange}:${instrument.ticker}` : null),
    tradable: overlay?.tradable === true && quoteReady,
    referencePriceIdr,
    referencePriceUsd,
    changePct: meta?.change24hPct ?? null,
    previousCloseUsd: overlay?.previousCloseUsd ?? null,
    rupiahPerUsd,
    minOrderIdr: overlay?.minOrderIdr ?? DEFAULT_MIN_ORDER_IDR,
    balanceIdr: overlay?.balanceIdr ?? 0,
    holdingsShares: overlay?.holdingsShares ?? "0",
    marketOpen: isUsEquitySessionOpen(now),
    accountRestricted: overlay?.accountRestricted === true,
    issuers: issuerRows(instrument),
    feed: activityFeed(instrument.ticker),
    liveActivity: readMockLiveActivityEnabled(),
    history: tradeHistory(instrument.ticker),
    holdings: holdingRows(instrument.ticker),
    fundamentals: overlay?.fundamentals ?? null,
    issuerLogic: overlay?.issuerLogic ?? null,
    peers: stockSwitcher.map((peer) => ({ ...peer })),
  };
}
