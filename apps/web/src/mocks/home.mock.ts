import { xstocksTokenLogo } from "@/features/buy-stock/model/stock-logo-url";
import type { AssetHistoryPoint, DateRangePreset, HomeDashboardData } from "@/types/home.types";

const USD_TO_IDR = 16650;

const BASE_SERIES_OFFSETS = [
  -5600, -9200, -7800, -2100, 1400, -1800, -4500, -6100, -8300, -4200, -1100, 900, -2400, 600, 2100,
  -900, 1800, 3400, 2600, 4100, 1900, -1200, 800, 2700, 1200, -600, 1600, 2900, 900, -2800, -1400,
  1100, 3100, 2200, 400, -1900, 600, 2800, 1700, 3500, 4200, 2100, 700, -800, 1900, 3800, 2500,
  1400, -3400, -1200, 1700, 3600, 4100, 2900, 5683,
];

function buildHistory(range: DateRangePreset, from?: string, to?: string): AssetHistoryPoint[] {
  const baseValue = 5323487;
  const now = Date.now();

  let startMs = now - 30 * 24 * 60 * 60 * 1000;
  let endMs = now;

  if (range === "24h") {
    startMs = now - 24 * 60 * 60 * 1000;
  } else if (range === "7d") {
    startMs = now - 7 * 24 * 60 * 60 * 1000;
  } else if (range === "90d") {
    startMs = now - 90 * 24 * 60 * 60 * 1000;
  } else if (range === "1y") {
    startMs = now - 365 * 24 * 60 * 60 * 1000;
  } else if (range === "custom" && from && to) {
    const parsedFrom = Date.parse(from);
    const parsedTo = Date.parse(to);
    if (!Number.isNaN(parsedFrom) && !Number.isNaN(parsedTo) && parsedFrom <= parsedTo) {
      startMs = parsedFrom;
      endMs = Math.max(parsedFrom + 24 * 60 * 60 * 1000, parsedTo);
    }
  }

  const count = BASE_SERIES_OFFSETS.length;
  const stepMs = Math.max(60_000, Math.floor((endMs - startMs) / (count - 1)));

  return BASE_SERIES_OFFSETS.map((offset, index) => {
    const valueIdr = baseValue + offset;
    return {
      time: new Date(startMs + index * stepMs).toISOString(),
      valueIdr,
      valueUsd: Number((valueIdr / USD_TO_IDR).toFixed(2)),
    };
  });
}

/** Unconfigured account: no recorded balances or activity, with the Apple preview still available. */
export function getEmptyHomeDashboard(): HomeDashboardData {
  const preview = getMockHomeDashboard();
  return {
    ...preview,
    userName: "",
    marketStatus: "open",
    totalAssetsIdr: 0,
    pnlIdr: 0,
    pnlPct: 0,
    rupiahBalanceIdr: 0,
    stockValueIdr: 0,
    sharesHeld: 0,
    history: [],
    recentActivity: [],
    isEmptyAccount: true,
  };
}

export function getMockHomeDashboard(params?: {
  range?: DateRangePreset;
  from?: string;
  to?: string;
}): HomeDashboardData {
  const range = params?.range ?? "30d";
  const history = buildHistory(range, params?.from, params?.to);

  return {
    userName: "Rani",
    marketStatus: "weekend",
    accountStatus: "active",
    usdToIdrRate: USD_TO_IDR,
    totalAssetsIdr: 5_329_170,
    pnlIdr: 5_683,
    pnlPct: 0.11,
    rupiahBalanceIdr: 5_000_000,
    stockValueIdr: 329_170,
    sharesHeld: 0.0562,
    sharesTicker: "AAPL",
    featuredStock: {
      symbol: "AAPL",
      name: "Apple",
      subtitle: "AAPL · token saham",
      priceIdr: 5_857_470,
      priceUsd: 351.8,
      change24hPct: 0.91,
      sparkline: [
        345.2, 346.1, 344.8, 347.0, 346.5, 348.2, 347.9, 349.1, 348.6, 350.4, 349.8, 351.1, 350.5,
        351.8,
      ],
      href: "/stocks/aapl",
      logoUrl: xstocksTokenLogo("AAPLx"),
    },
    earnApyPct: 2.29,
    history,
    recentActivity: [
      {
        id: "act-1",
        type: "dividend",
        title: "Dividen Apple (reinvest)",
        dateLabel: "21 Nov",
        statusLabel: "Berhasil",
        amountLabel: "+0,00003 saham",
        isPositive: true,
      },
      {
        id: "act-2",
        type: "buy",
        title: "Beli Apple",
        dateLabel: "20 Nov",
        statusLabel: "Berhasil",
        amountLabel: "-Rp238.918",
      },
      {
        id: "act-3",
        type: "buy",
        title: "Beli Apple",
        dateLabel: "19 Nov",
        statusLabel: "Berhasil",
        amountLabel: "-Rp86.365",
      },
      {
        id: "act-4",
        type: "deposit",
        title: "Deposit Rupiah",
        dateLabel: "18 Nov",
        statusLabel: "Berhasil",
        amountLabel: "+Rp5.000.000",
        isPositive: true,
      },
    ],
  };
}
