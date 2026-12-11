import type { TradingProfile } from "../../src/types/trading-profile.types";
import { xstocksTokenLogo } from "../../src/features/buy-stock/model/stock-logo-url";

export function tradingProfileFixture(
  symbol: string,
  patch: Partial<TradingProfile> = {},
): TradingProfile {
  const ticker = symbol.toUpperCase();
  const tradable = ticker === "AAPL";
  return {
    ticker,
    name: tradable ? "Apple" : ticker,
    shortName: tradable ? "Apple" : ticker,
    displayName: tradable ? "Apple Inc." : ticker,
    exchange: "NASDAQ",
    logoUrl: tradable ? xstocksTokenLogo("AAPLx") : null,
    tradingViewSymbol: `NASDAQ:${ticker}`,
    tradable,
    referencePriceIdr: tradable ? 5_857_470 : null,
    referencePriceUsd: tradable ? 351.8 : null,
    changePct: tradable ? 0.91 : null,
    previousCloseUsd: tradable ? 348.62 : null,
    rupiahPerUsd: tradable ? 16_650 : null,
    minOrderIdr: 50_000,
    balanceIdr: tradable ? 5_889_000 : 0,
    holdingsShares: tradable ? "0.0562" : "0",
    marketOpen: true,
    accountRestricted: false,
    issuers: tradable
      ? [
          { token: "AAPLx", name: "xStocks", documentUrl: "https://example.com/aaplx" },
          { token: "AAPLon", name: "Ondo", documentUrl: "https://example.com/aaplon" },
        ]
      : [],
    feed: [],
    history: [],
    holdings: [],
    fundamentals: null,
    issuerLogic: null,
    peers: [],
    ...patch,
    ticker,
  };
}
