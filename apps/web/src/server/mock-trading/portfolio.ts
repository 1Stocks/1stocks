import { quotedStock } from "@1stocks/shared";
import type { MockPortfolio } from "@/types/mock-trading.types";
import type { TradingProfile } from "@/types/trading-profile.types";
import { ledgerStatus, TOKEN_SCALE, type Ledger } from "./ledger";
import { mockQuoteProvider } from "./quote-provider";

export function mockPortfolio(ledger: Ledger, now = Date.now()): MockPortfolio {
  const market = mockQuoteProvider.market(new Date(now));
  const ordered = quotedStock.issuerTokens.flatMap((token) => {
    const position = ledger.positions[token];
    const issuer = market.issuers.find((item) => item.token === token);
    if (!position || !issuer) return [];
    const units = position.tokenAtomic / TOKEN_SCALE;
    const shares = units * issuer.multiplier;
    return [
      {
        id: token,
        ticker: "AAPL",
        token,
        shares: shares.toFixed(8),
        averagePriceIdr: position.costAtomic / 100 / shares,
        costBasisIdr: position.costAtomic / 100,
        valueIdr: units * issuer.bid * market.fx,
      },
    ];
  });
  return {
    balanceIdr: ledger.balanceAtomic / 100,
    holdingsShares: ordered.reduce((sum, position) => sum + Number(position.shares), 0).toFixed(8),
    holdings: ordered,
    history: ledger.history.map((entry) => ({ ...entry, status: ledgerStatus(entry, now) })),
  };
}

export function profileWithMockLedger(profile: TradingProfile, ledger: Ledger): TradingProfile {
  if (profile.ticker !== "AAPL") return { ...profile, balanceIdr: ledger.balanceAtomic / 100 };
  const { balanceIdr, holdings, holdingsShares, history } = mockPortfolio(ledger);
  return {
    ...profile,
    balanceIdr,
    holdings,
    holdingsShares,
    history: history.flatMap((entry) => {
      if (entry.type !== "buy" && entry.type !== "sell") return [];
      return [
        {
          id: entry.id,
          at: new Date(entry.createdAt).toISOString(),
          ticker: profile.ticker,
          token: entry.type === "buy" ? entry.token : Object.keys(entry.lots).join(", "),
          feeIdr: entry.feeAtomic / 100,
          side: entry.type,
          priceIdr: entry.amountAtomic / 100 / entry.shares,
          shares: entry.shares.toFixed(8),
          totalIdr: entry.amountAtomic / 100,
          status: entry.status,
        },
      ];
    }),
  };
}
