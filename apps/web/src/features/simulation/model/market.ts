import market from "../../../mocks/luthfi-market-snapshot.json";
import type { Account } from "./simulation-types";

export const fx = 18417;
export const demoStocks = market;
export const demoPriceTicker = [...market].sort((a, b) => b.cap - a.cap).slice(0, 16);
export const demoPrices = new Map(market.map((stock) => [stock.symbol, stock]));
export const getStock = (symbol?: string) => demoPrices.get(symbol ?? "AAPL") ?? market[0];
export const issuerNames = {
  B: "Binance bStocks",
  on: "Ondo Global Markets",
  x: "xStocks (Kraken)",
};

export function positions(account: Account) {
  return Object.entries(account.hold)
    .filter(([, amount]) => amount > 0)
    .flatMap(([token, amount]) => {
      const stock = demoPrices.get(token.replace(/(on|x|B)$/, ""));
      if (!stock) return [];
      const shares = amount * (token === "AAPLon" ? 1.0041 : token === "AAPLx" ? 1.0027 : 1);
      return [{ token, stock, amount, shares, value: shares * stock.usd * fx }];
    });
}

export function exampleOffers(amount: number, symbol: string, marketState: string | null) {
  const stock = getStock(symbol);
  return (stock.issuers ?? ["on"])
    .flatMap((issuer) => {
      if (issuer !== "B" && issuer !== "on" && issuer !== "x") return [];
      const spread = { B: 0.0012, on: 0.0014, x: 0.002 }[issuer];
      const slip = (marketState === "weekend" ? 3.5 : marketState === "closed" ? 2.5 : 1) * spread;
      const available =
        !(issuer === "on" && marketState === "weekend") &&
        amount <= { B: 500e6, on: 800e6, x: 300e6 }[issuer];
      const fee = Math.max(2_500, amount * 0.003);
      const sharePrice = stock.usd * fx * (1.001 + slip);
      return [
        {
          token: symbol + issuer,
          issuer: issuerNames[issuer],
          available,
          slip,
          fee,
          sharePrice,
          shares: Math.max(0, amount - fee) / sharePrice,
          reserve: issuer === "on" ? "≥100,5%" : "100%",
        },
      ];
    })
    .sort((a, b) => Number(b.available) - Number(a.available) || a.sharePrice - b.sharePrice);
}
