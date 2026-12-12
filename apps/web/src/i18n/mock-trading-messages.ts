import type { TradeSide } from "@1stocks/shared";
import type { Locale } from "./config";

type MockTradingMessages = {
  checks: { reserves: string; liquidity: string; tradability: string; dividends: string };
  reasons: { allFail: string; lowestCost: string; qualityTieBreak: string };
  pending: string;
  completed: (side: TradeSide, shares: string, name: string) => string;
};

export const mockTradingMessages = {
  id: {
    checks: {
      reserves: "Cadangan 1:1",
      liquidity: "Likuiditas cukup untuk order ini",
      tradability: "Bisa diperdagangkan sekarang",
      dividends: "Dividen tetap dinikmati",
    },
    reasons: {
      allFail: "Tidak ada penerbit yang memenuhi semua syarat",
      lowestCost: "Harga per saham terendah",
      qualityTieBreak: "Kualitas tertinggi dalam selisih harga 0,05%",
    },
    pending: "Order dikirim. Menunggu konfirmasi…",
    completed: (side, shares, name) =>
      `${side === "sell" ? "Jual" : "Beli"} ${shares} saham ${name} berhasil`,
  },
  en: {
    checks: {
      reserves: "1:1 reserves",
      liquidity: "Enough liquidity for this order",
      tradability: "Tradable now",
      dividends: "Dividend exposure retained",
    },
    reasons: {
      allFail: "No issuer meets every requirement",
      lowestCost: "Lowest cost per share",
      qualityTieBreak: "Highest quality within a 0.05% price difference",
    },
    pending: "Order sent. Waiting for confirmation…",
    completed: (side, shares, name) =>
      `${side === "sell" ? "Sold" : "Bought"} ${shares} shares of ${name}`,
  },
} satisfies Record<Locale, MockTradingMessages>;
