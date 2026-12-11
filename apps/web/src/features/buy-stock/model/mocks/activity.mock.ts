import type { LiveFeedItem, TradeHistoryItem, HoldingItem } from "@/types/trading-profile.types";

const feedByTicker: Record<string, LiveFeedItem[]> = {
  AAPL: [
    {
      id: "feed-1",
      nameMask: "b•••••",
      side: "buy",
      amountIdr: 2_000_000,
      shares: null,
      minutesAgo: 0,
    },
    {
      id: "feed-2",
      nameMask: "d•••••",
      side: "buy",
      amountIdr: null,
      shares: "0.1433",
      minutesAgo: 2,
    },
    {
      id: "feed-3",
      nameMask: "a•••••",
      side: "buy",
      amountIdr: 1_000_000,
      shares: null,
      minutesAgo: 7,
    },
    {
      id: "feed-4",
      nameMask: "s•••••",
      side: "buy",
      amountIdr: null,
      shares: "1.1126",
      minutesAgo: 21,
    },
    {
      id: "feed-5",
      nameMask: "d•••••",
      side: "buy",
      amountIdr: null,
      shares: "0.5704",
      minutesAgo: 50,
    },
  ],
};

const historyByTicker: Record<string, TradeHistoryItem[]> = {
  AAPL: [
    {
      id: "hist-1",
      at: "2026-11-28T15:23:00.000Z",
      ticker: "AAPL",
      token: "AAPLx",
      side: "buy",
      priceIdr: 5_798_981,
      shares: "0.0412",
      totalIdr: 238_938,
      status: "filled",
    },
    {
      id: "hist-2",
      at: "2026-11-29T15:23:00.000Z",
      ticker: "AAPL",
      token: "AAPLon",
      side: "buy",
      priceIdr: 5_742_163,
      shares: "0.0150",
      totalIdr: 86_305,
      status: "filled",
    },
  ],
};

const holdingsByTicker: Record<string, HoldingItem[]> = {
  AAPL: [
    {
      id: "hold-1",
      ticker: "AAPL",
      token: "AAPLx",
      shares: "0.0562",
      averagePriceIdr: 5_770_000,
      valueIdr: 326_668,
    },
  ],
};

export function activityFeed(ticker: string): LiveFeedItem[] {
  return feedByTicker[ticker.toUpperCase()] ?? [];
}

export function tradeHistory(ticker: string): TradeHistoryItem[] {
  return historyByTicker[ticker.toUpperCase()] ?? [];
}

export function holdingRows(ticker: string): HoldingItem[] {
  return holdingsByTicker[ticker.toUpperCase()] ?? [];
}
