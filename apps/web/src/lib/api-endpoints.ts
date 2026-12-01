export const apiEndpoints = {
  quotes: (symbol: string) => `/api/quotes/${symbol}`,
  analysis: (symbol: string) => `/api/analysis/${symbol}`,
  solanaBalance: "/api/wallet/solana-balance",
  officialHoldings: "/api/wallet/official-holdings",
} as const;
