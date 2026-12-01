export const supportedStocks = [
  { symbol: "AAPL", isin: "US0378331005", catalogId: "us0378331005" },
] as const;

export type SupportedSymbol = (typeof supportedStocks)[number]["symbol"];

export function findSupportedStock(symbol: string) {
  return supportedStocks.find((stock) => stock.symbol === symbol.toUpperCase());
}
