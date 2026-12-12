import { issuerProfiles, quotedStock, type IssuerToken } from "@1stocks/shared";
import { isUsEquitySessionOpen } from "@/features/buy-stock/model/market-session";
import { stockMarketMeta } from "@/mocks/markets.mock";
import type { AssessmentInput } from "./assessment";
import { TOKEN_SCALE, type Ledger } from "./ledger";

const SWAP_SPREAD = 0.001;
const apple = stockMarketMeta("AAPL");
const sessionKeys = ["open", "closed", "weekend"] as const;
type MarketSession = (typeof sessionKeys)[number];

export const demoIssuers = {
  AAPLB: {
    multiplier: 1,
    spread: 0.001,
    depth: 600_000,
    premium: [0.0004, 0.0012, 0.0018],
    reserve: 0.75,
    rights: 0.8,
    sourceUrl: "https://www.binance.com/en/support/faq/detail/f0c03cd6509a4085b4cce1636f16be38",
  },
  AAPLon: {
    multiplier: 1.0041,
    spread: 0.0008,
    depth: 2_400_000,
    premium: [0.001, 0.0016, 0.0045],
    reserve: 0.95,
    rights: 0.85,
    sourceUrl: issuerProfiles.AAPLon.documentUrl,
  },
  AAPLx: {
    multiplier: 1.0027,
    spread: 0.0014,
    depth: 1_300_000,
    premium: [0.0018, 0.0002, 0.002],
    reserve: 0.85,
    rights: 0.8,
    sourceUrl: issuerProfiles.AAPLx.documentUrl,
  },
} as const;

type IssuerMarket = {
  token: IssuerToken;
  bid: number;
  ask: number;
  depth: number;
  multiplier: number;
  reserve: AssessmentInput["reserve"];
  rights: AssessmentInput["rights"];
  tradable: AssessmentInput["tradable"];
};

type Market = { fx: number; issuers: IssuerMarket[] };

export interface QuoteProvider {
  market(now: Date, simulatePriceMoves?: boolean): Market;
}

function marketSession(now: Date): MarketSession {
  if (isUsEquitySessionOpen(now)) return "open";
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "America/New_York",
  }).format(now);
  return weekday === "Sat" || weekday === "Sun" ? "weekend" : "closed";
}

export const mockQuoteProvider: QuoteProvider = {
  market(now, simulatePriceMoves = false) {
    if (!apple?.priceUsd || !apple.priceIdr) throw new Error("Missing Apple market fixture");
    const tick = Math.floor(now.getTime() / 5_000);
    const priceMove = simulatePriceMoves ? Math.sin(tick / 4) * 0.001 : 0;
    const usd = apple.priceUsd * (1 + priceMove);
    const session = marketSession(now);
    const index = sessionKeys.indexOf(session);
    return {
      fx: Math.round(apple.priceIdr / apple.priceUsd),
      issuers: quotedStock.issuerTokens.map((token) => {
        const row = demoIssuers[token];
        const spread = row.spread * [1, 2.5, 3.5][index];
        const depth = row.depth * [1, 0.6, token === "AAPLon" ? 0.25 : 0.45][index];
        const mid = usd * row.multiplier * (1 + row.premium[index]);
        // These evidence links identify the products. Scores and mint windows are demo fixtures.
        const evidence = { sourceUrl: row.sourceUrl, verifiedAt: "2026-12-08", reviewer: "demo" };
        return {
          token,
          multiplier: row.multiplier,
          depth,
          bid: mid * (1 - spread / 2),
          ask: mid * (1 + spread / 2),
          reserve: { value: { passes: true, score: row.reserve }, evidence },
          rights: { value: { passes: true, score: row.rights }, evidence },
          tradable: { value: session !== "weekend" || token !== "AAPLon", evidence },
        };
      }),
    };
  },
};

export function feeFor(amountAtomic: number) {
  return Math.max(250_000, Math.round(amountAtomic * 0.003));
}

export function priceBuy(market: Market, amountAtomic: number) {
  const feeAtomic = feeFor(amountAtomic);
  const usd = ((amountAtomic - feeAtomic) / 100 / market.fx) * (1 - SWAP_SPREAD);
  return market.issuers.map((issuer) => {
    const slippage = (usd / issuer.depth) * 0.25;
    const tokenAtomic = Math.floor((usd / (issuer.ask * (1 + slippage))) * TOKEN_SCALE);
    const shares = (tokenAtomic / TOKEN_SCALE) * issuer.multiplier;
    return {
      ...issuer,
      slippage,
      tokenAtomic,
      shares,
      costPerShare: amountAtomic / 100 / shares,
      feeAtomic,
    };
  });
}

export function priceIssuerSale(market: Market, issuer: IssuerMarket, shares: number) {
  const tokenAtomic = Math.floor((shares / issuer.multiplier) * TOKEN_SCALE);
  if (!Number.isSafeInteger(tokenAtomic) || tokenAtomic <= 0) return undefined;
  const notional = (tokenAtomic / TOKEN_SCALE) * issuer.bid;
  const slippage = (notional / issuer.depth) * 0.25;
  if (slippage >= 1) return undefined;
  const gross = Math.round(notional * (1 - slippage) * market.fx * (1 - SWAP_SPREAD) * 100);
  const feeAtomic = feeFor(gross);
  return { tokenAtomic, slippage, feeAtomic, amountAtomic: gross - feeAtomic };
}

export function priceSell(market: Market, ledger: Ledger, shares: number) {
  const issuers = [...market.issuers].sort((a, b) => b.bid / b.multiplier - a.bid / a.multiplier);
  const lots: Partial<Record<IssuerToken, number>> = {};
  let remaining = shares;
  let usd = 0;
  for (const issuer of issuers) {
    const have = ledger.positions[issuer.token]?.tokenAtomic ?? 0;
    const units = Math.min(have, Math.ceil((remaining / issuer.multiplier) * TOKEN_SCALE));
    if (!units) continue;
    const tokens = units / TOKEN_SCALE;
    const notional = tokens * issuer.bid;
    const slippage = (notional / issuer.depth) * 0.25;
    usd += notional * (1 - slippage);
    lots[issuer.token] = units;
    remaining -= tokens * issuer.multiplier;
    if (remaining <= 1e-9) break;
  }
  if (remaining > 1e-9 || !Object.keys(lots).length) return undefined;
  const gross = Math.round(usd * market.fx * (1 - SWAP_SPREAD) * 100);
  const feeAtomic = feeFor(gross);
  return {
    shares: shares - remaining,
    lots,
    amountAtomic: Math.max(0, gross - feeAtomic),
    feeAtomic,
  };
}
