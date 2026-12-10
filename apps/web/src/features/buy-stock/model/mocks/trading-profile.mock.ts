import type { Fundamentals, IssuerLogicRow } from "@/types/trading-profile.types";

export type TradingOverlay = {
  ticker: string;
  displayName: string;
  shortName: string;
  tradingViewSymbol: string;
  tradable: boolean;
  previousCloseUsd: number;
  minOrderIdr: number;
  balanceIdr: number;
  holdingsShares: string;
  accountRestricted: boolean;
  fundamentals: Fundamentals;
  issuerLogic: IssuerLogicRow[];
};

/**
 * Tradability and the figures that have no API yet live here.
 * Adding another tradable stock is a new record, not a component branch.
 */
export const tradingOverlays: readonly TradingOverlay[] = [
  {
    ticker: "AAPL",
    displayName: "Apple Inc.",
    shortName: "Apple",
    tradingViewSymbol: "NASDAQ:AAPL",
    tradable: true,
    previousCloseUsd: 348.62,
    minOrderIdr: 50_000,
    balanceIdr: 5_889_000,
    holdingsShares: "0.0562",
    accountRestricted: false,
    fundamentals: {
      marketCapUsd: 5_240_000_000_000,
      openUsd: 349.04,
      previousCloseUsd: 348.62,
      dayLowUsd: 347.1,
      dayHighUsd: 353.22,
      week52LowUsd: 169.21,
      week52HighUsd: 260.1,
      averageVolume: "52,4 jt",
      pe: "47,41",
      epsUsd: 7.42,
      dividend: "$1,04 · 0,3%",
      beta: "1,21",
      sharesOutstanding: "14,9 miliar",
      sectorKey: "technology",
      industryKey: "consumerElectronics",
      exchangeCode: "NASDAQ",
      exchangeName: "Nasdaq",
      nextEarnings: "29 Jan 2027",
      ceo: "Tim Cook",
      headquarters: "Cupertino, California",
      employees: "164.000",
    },
    issuerLogic: [
      {
        token: "AAPLB",
        issuer: "bStocks",
        legalEntity: "BTech Holdings Ltd",
        chain: "BNB Chain",
        collateral: "1:1, daily proof",
        dividend: "Reinvested",
        fees: "0,05%",
        transfer: "Allowlist",
        sharesPerToken: "1,0000",
      },
      {
        token: "AAPLon",
        issuer: "Ondo",
        legalEntity: "Ondo Global Markets (BVI) Ltd",
        chain: "Solana",
        collateral: "1:1 plus buffer",
        dividend: "Reinvested",
        fees: "0,05%",
        transfer: "Wallet allowlist",
        sharesPerToken: "1,0614",
      },
      {
        token: "AAPLx",
        issuer: "xStocks",
        legalEntity: "Backed Assets (JE) Ltd",
        chain: "Solana",
        collateral: "1:1, independent attestation",
        dividend: "Reinvested",
        fees: "Not published",
        transfer: "Unrestricted",
        sharesPerToken: "1,0027",
      },
    ],
  },
];

export const stockSwitcher = [
  { ticker: "AAPL", name: "Apple Inc.", issuerCount: 3, priceIdr: 5_857_470, changePct: 0.91 },
  { ticker: "TSLA", name: "Tesla Inc.", issuerCount: 3, priceIdr: 6_893_933, changePct: 2.14 },
  { ticker: "NVDA", name: "NVIDIA Corp.", issuerCount: 3, priceIdr: 2_314_350, changePct: -7.81 },
  { ticker: "MSFT", name: "Microsoft Inc.", issuerCount: 2, priceIdr: 7_492_750, changePct: -3.66 },
  { ticker: "V", name: "Visa Inc.", issuerCount: 2, priceIdr: 5_301_360, changePct: -0.84 },
  { ticker: "NKE", name: "Nike Inc.", issuerCount: 1, priceIdr: 1_513_085, changePct: -2.42 },
] as const;

export function tradingOverlay(ticker: string) {
  return tradingOverlays.find((item) => item.ticker === ticker.toUpperCase());
}
