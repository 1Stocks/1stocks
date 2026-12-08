import {
  quotedStock,
  tokenRegistry,
  type BuyToken,
  type IssuerEvaluation,
  type IssuerSelection,
  type IssuerToken,
  type StockQuoteResult,
  type IssuerComparisonGap,
  type PurchaseRoute,
} from "@1stocks/shared";
import { catalog } from "@1stocks/asset-catalog/catalog";
import { findSupportedStock, type SupportedSymbol } from "@1stocks/asset-catalog/supported-stocks";
import {
  catalogDeploymentId,
  SOLANA_MAINNET,
  SOLANA_MAINNET_CHAIN_ID,
} from "@1stocks/asset-catalog/networks";
import {
  eligibilityRouteKey,
  evaluatePurchaseEligibility,
  type EligibilityContext,
  type EligibilityEvidence,
} from "./purchase-eligibility";
import { formatIdrx, rankPurchaseOffers, type PurchaseOffer } from "./purchase-ranking";

type Quoted = Extract<StockQuoteResult, { status: "quoted" }>;
type Quotable = Extract<IssuerEvaluation, { status: "quotable" }>;

export type IssuerEvidence = {
  investor?: EligibilityContext["investor"];
  eligibility?: EligibilityEvidence;
  exposure?: {
    underlying: typeof quotedStock.ticker;
    deploymentId: string;
    equivalenceGroup: string;
    sharesNumerator: string;
    sharesDenominator: string;
    source: string;
    expiresAt: number;
  };
  quoteCosts?: {
    routeKey: string;
    expiresAt: number;
    priceImpactBps: number;
    maxPriceImpactBps: number;
  };
};
export type IssuerEvidenceByToken = Partial<Record<BuyToken, IssuerEvidence>>;

const issuerNames = { AAPLx: "xstocks", AAPLon: "ondo", AAPLB: "bstocks" } as const;
const idrx = tokenRegistry.IDRX.solanaMainnet.mint;

function productsFor(symbol: SupportedSymbol) {
  const stock = findSupportedStock(symbol);
  if (!stock || stock.symbol !== quotedStock.ticker) return [];
  return catalog.find((asset) => asset.id === stock.catalogId)?.products ?? [];
}

function productFor(token: IssuerToken, symbol: SupportedSymbol) {
  return productsFor(symbol).find(
    (product) => product.issuer === issuerNames[token] && product.symbol === token,
  );
}

export function previewRoute(token: BuyToken, id: string, tool: string | null): PurchaseRoute {
  return {
    id,
    issuer: issuerNames[token],
    provider: "LI.FI",
    tool,
    funding: { chainId: SOLANA_MAINNET_CHAIN_ID, address: idrx.address },
    deployment: {
      chainId: SOLANA_MAINNET_CHAIN_ID,
      address: tokenRegistry[token].solanaMainnet.mint.address,
    },
  };
}

function supportsQuotePreview(token: IssuerToken, symbol: SupportedSymbol): token is BuyToken {
  const registry = tokenRegistry[token];
  return (
    registry.supportsQuotePreview &&
    registry.solanaMainnet.status === "verified" &&
    productFor(token, symbol)?.deployments.some(
      (deployment) =>
        deployment.chain === SOLANA_MAINNET &&
        deployment.address === registry.solanaMainnet.mint?.address,
    ) === true
  );
}

function contextFor(
  token: IssuerToken,
  symbol: SupportedSymbol,
  evidence?: IssuerEvidence,
  route?: PurchaseRoute,
): EligibilityContext {
  const registry = tokenRegistry[token].solanaMainnet;
  const deployment = productFor(token, symbol)?.deployments.find((item) =>
    registry.status === "verified"
      ? item.chain === SOLANA_MAINNET && item.address === registry.mint.address
      : true,
  );
  return {
    issuer: issuerNames[token],
    jurisdiction: "ID",
    deploymentId: deployment ? catalogDeploymentId(deployment.chain, deployment.address) : "",
    investor: evidence?.investor,
    routeKey: route && eligibilityRouteKey(route),
  };
}

function verifiedExposure(
  context: EligibilityContext,
  evidence: IssuerEvidence | undefined,
  now: number,
) {
  const exposure = evidence?.exposure;
  if (
    !exposure ||
    !(exposure.expiresAt > now) ||
    exposure.underlying !== quotedStock.ticker ||
    exposure.deploymentId !== context.deploymentId ||
    !exposure.equivalenceGroup.trim() ||
    URL.parse(exposure.source)?.protocol !== "https:" ||
    !/^[1-9]\d{0,29}$/.test(exposure.sharesNumerator) ||
    !/^[1-9]\d{0,29}$/.test(exposure.sharesDenominator)
  )
    return null;
  return exposure;
}

function totalIdrxCost(input: string, quote: Quoted) {
  if (quote.costData !== "reported") return null;
  let total = BigInt(input);
  for (const fee of [...quote.feeCosts, ...quote.gasCosts]) {
    const value = BigInt(fee.amount.amountAtomic);
    if (value === 0n || fee.included === true) continue;
    if (
      fee.included !== false ||
      fee.amount.mint !== idrx.address ||
      fee.amount.decimals !== idrx.decimals
    )
      return null;
    total += value;
  }
  return total;
}

export async function selectIssuer(
  amount: string,
  getQuote: (token: BuyToken) => Promise<StockQuoteResult>,
  now: () => number,
  evidence: IssuerEvidenceByToken = {},
  symbol: SupportedSymbol = "AAPL",
): Promise<{ quotes: StockQuoteResult[]; selection: IssuerSelection }> {
  const stock = findSupportedStock(symbol);
  if (!stock || stock.symbol !== quotedStock.ticker) throw new Error("unsupported-symbol");
  const beforeFetch = now();
  const requested: BuyToken[] = [];
  const excluded = new Map<
    IssuerToken,
    Extract<IssuerEvaluation, { status: "excluded" }>["reason"]
  >();

  for (const token of quotedStock.issuerTokens) {
    const attestation = token === "AAPLB" ? undefined : evidence[token];
    const eligibility = evaluatePurchaseEligibility(
      contextFor(token, symbol, attestation),
      beforeFetch,
      attestation?.eligibility,
    );
    if (eligibility.reason === "ISSUER_RESTRICTS_INDONESIA") {
      excluded.set(token, "JURISDICTION_RESTRICTED");
    } else if (eligibility.status === "RESTRICTED" || productFor(token, symbol)?.halted) {
      excluded.set(token, "PRODUCT_RESTRICTED");
    } else if (supportsQuotePreview(token, symbol)) {
      requested.push(token);
    } else {
      excluded.set(token, "UNSUPPORTED_SOLANA");
    }
  }

  const quotes = await Promise.all(requested.map(getQuote));
  const current = now();
  const candidates: IssuerEvaluation[] = [];
  const offers: PurchaseOffer[] = [];

  for (const token of quotedStock.issuerTokens) {
    const reason = excluded.get(token);
    if (reason || token === "AAPLB") {
      candidates.push({ token, status: "excluded", reason: reason ?? "UPSTREAM_ERROR" });
      continue;
    }
    const quote = quotes.find((item) => item.token === token);
    if (!quote || quote.status === "unavailable") {
      candidates.push({ token, status: "excluded", reason: quote?.code ?? "UPSTREAM_ERROR" });
      continue;
    }
    if (!(Date.parse(quote.expiresAt) > current)) {
      candidates.push({ token, status: "excluded", reason: "QUOTE_EXPIRED" });
      continue;
    }

    const route = previewRoute(token, quote.quoteId, quote.router);
    const attestation = evidence[token];
    const context = contextFor(token, symbol, attestation, route);
    const eligibility = evaluatePurchaseEligibility(context, current, attestation?.eligibility);
    if (eligibility.status === "RESTRICTED") {
      candidates.push({ token, status: "excluded", reason: "PRODUCT_RESTRICTED" });
      continue;
    }

    const exposure = verifiedExposure(context, attestation, current);
    const quoteCosts = attestation?.quoteCosts;
    const verifiedCosts =
      quoteCosts && quoteCosts.routeKey === context.routeKey && quoteCosts.expiresAt > current
        ? quoteCosts
        : null;
    const cost = verifiedCosts ? totalIdrxCost(amount, quote) : null;
    const output = BigInt(quote.output.amountAtomic);
    const minimum = BigInt(quote.minimumOutputAtomic);
    const gaps: IssuerComparisonGap[] = [];
    if (eligibility.status !== "ELIGIBLE") gaps.push("ELIGIBILITY_UNVERIFIED");
    if (!exposure) gaps.push("EXPOSURE_UNVERIFIED");
    if (cost === null || minimum === 0n) gaps.push("COST_INCOMPLETE");
    if (cost !== null && cost > BigInt(amount)) gaps.push("BUDGET_EXCEEDED");
    if (verifiedCosts && verifiedCosts.priceImpactBps > verifiedCosts.maxPriceImpactBps) {
      gaps.push("PRICE_IMPACT_EXCEEDED");
    }
    candidates.push({
      token,
      status: "quotable",
      quoteId: quote.quoteId,
      gaps,
      productEligibility: eligibility.status === "ELIGIBLE" ? "verified" : "unverified",
      receiveBufferBps: Number(((output - minimum) * 10_000n) / output),
    });
    offers.push({
      route,
      eligibility: eligibility.status,
      budget: { unit: "IDRX", amountAtomic: amount },
      economics:
        exposure && verifiedCosts && cost !== null
          ? {
              totalCostAtomic: cost.toString(),
              outputAtomic: quote.output.amountAtomic,
              minimumAtomic: quote.minimumOutputAtomic,
              outputDecimals: quote.output.decimals,
              priceImpactBps: verifiedCosts.priceImpactBps,
              maxPriceImpactBps: verifiedCosts.maxPriceImpactBps,
              issuerExposure: {
                instrument: stock.isin,
                equivalenceGroup: exposure.equivalenceGroup,
                numerator: exposure.sharesNumerator,
                denominator: exposure.sharesDenominator,
              },
            }
          : null,
    });
  }

  const quotable = candidates.filter(
    (candidate): candidate is Quotable => candidate.status === "quotable",
  );
  const shownQuotes = quotes.filter(
    (quote) =>
      !candidates.some(
        (candidate) =>
          candidate.token === quote.token &&
          candidate.status === "excluded" &&
          candidate.reason === "PRODUCT_RESTRICTED",
      ),
  );
  const unavailable = (
    reason: Extract<IssuerSelection["decision"], { status: "unavailable" }>["reason"],
  ) =>
    ({
      quotes: shownQuotes,
      selection: { candidates, decision: { status: "unavailable", reason } },
    }) as const;
  if (quotable.length === 0) return unavailable("NO_FRESH_ROUTES");
  if (quotable.length === 1) {
    const [{ token, quoteId }] = quotable;
    return {
      quotes: shownQuotes,
      selection: {
        candidates,
        decision: { status: "only_quotable", token, quoteId, reason: "ONLY_FRESH_ROUTE" },
      },
    };
  }

  const ranking = rankPurchaseOffers(offers);
  for (const { offer, estimated, atMinimum } of ranking.compared) {
    const candidate = quotable.find(
      (entry) =>
        entry.quoteId === offer.route.id && issuerNames[entry.token] === offer.route.issuer,
    );
    if (candidate)
      candidate.costPerShare = {
        estimated: formatIdrx(estimated),
        atMinimumReceived: formatIdrx(atMinimum),
      };
  }
  if (ranking.status === "unavailable") return unavailable(ranking.reason);
  const winner = quotable.find(
    (candidate) =>
      candidate.quoteId === ranking.winner.id &&
      issuerNames[candidate.token] === ranking.winner.issuer,
  );
  if (!winner) return unavailable("MISSING_COMPARISON_DATA");
  return {
    quotes: shownQuotes,
    selection: {
      candidates,
      decision: {
        status: "recommended",
        token: winner.token,
        quoteId: winner.quoteId,
        route: ranking.winner,
        reason: "LOWEST_VERIFIED_EXECUTION_COST",
      },
    },
  };
}

/** Rank a reverse (token → IDRX) quote set by the highest minimum proceeds. */
export async function selectSellIssuer(
  shares: string,
  getQuote: (token: BuyToken) => Promise<StockQuoteResult>,
  now: () => number,
  evidence: IssuerEvidenceByToken = {},
  symbol: SupportedSymbol,
): Promise<{ quotes: StockQuoteResult[]; selection: IssuerSelection }> {
  void shares;
  const stock = findSupportedStock(symbol);
  if (!stock || stock.symbol !== quotedStock.ticker) throw new Error("unsupported-symbol");
  const beforeFetch = now();
  const requested: BuyToken[] = [];
  const excluded = new Map<
    IssuerToken,
    Extract<IssuerEvaluation, { status: "excluded" }>["reason"]
  >();

  for (const token of quotedStock.issuerTokens) {
    const attestation = token === "AAPLB" ? undefined : evidence[token];
    const eligibility = evaluatePurchaseEligibility(
      contextFor(token, symbol, attestation),
      beforeFetch,
      attestation?.eligibility,
    );
    if (eligibility.reason === "ISSUER_RESTRICTS_INDONESIA") {
      excluded.set(token, "JURISDICTION_RESTRICTED");
    } else if (eligibility.status === "RESTRICTED" || productFor(token, symbol)?.halted) {
      excluded.set(token, "PRODUCT_RESTRICTED");
    } else if (supportsQuotePreview(token, symbol)) {
      requested.push(token);
    } else {
      excluded.set(token, "UNSUPPORTED_SOLANA");
    }
  }

  const quotes = await Promise.all(requested.map(getQuote));
  const current = now();
  const candidates: IssuerEvaluation[] = [];

  for (const token of quotedStock.issuerTokens) {
    const reason = excluded.get(token);
    if (reason || token === "AAPLB") {
      candidates.push({ token, status: "excluded", reason: reason ?? "UPSTREAM_ERROR" });
      continue;
    }
    const quote = quotes.find((item) => item.token === token);
    if (!quote || quote.status === "unavailable") {
      candidates.push({ token, status: "excluded", reason: quote?.code ?? "UPSTREAM_ERROR" });
      continue;
    }
    if (!(Date.parse(quote.expiresAt) > current)) {
      candidates.push({ token, status: "excluded", reason: "QUOTE_EXPIRED" });
      continue;
    }
    const output = BigInt(quote.output.amountAtomic);
    const minimum = BigInt(quote.minimumOutputAtomic);
    const gaps: IssuerComparisonGap[] = [];
    const attestation = evidence[token];
    const route = quote.route ?? previewRoute(token, quote.quoteId, quote.router);
    const eligibility = evaluatePurchaseEligibility(
      contextFor(token, symbol, attestation, route),
      current,
      attestation?.eligibility,
    );
    if (eligibility.status === "RESTRICTED") {
      candidates.push({ token, status: "excluded", reason: "PRODUCT_RESTRICTED" });
      continue;
    }
    if (eligibility.status !== "ELIGIBLE") gaps.push("ELIGIBILITY_UNVERIFIED");
    if (!verifiedExposure(contextFor(token, symbol, attestation, route), attestation, current)) {
      gaps.push("EXPOSURE_UNVERIFIED");
    }
    if (quote.costData !== "reported" || minimum === 0n) gaps.push("COST_INCOMPLETE");
    candidates.push({
      token,
      status: "quotable",
      quoteId: quote.quoteId,
      gaps,
      productEligibility: eligibility.status === "ELIGIBLE" ? "verified" : "unverified",
      receiveBufferBps: Number(((output - minimum) * 10_000n) / output),
      costPerShare: {
        estimated: quote.idrxPerToken,
        atMinimumReceived: quote.idrxPerToken,
      },
    });
  }

  const shownQuotes = quotes.filter(
    (quote) =>
      !candidates.some(
        (candidate) =>
          candidate.token === quote.token &&
          candidate.status === "excluded" &&
          candidate.reason === "PRODUCT_RESTRICTED",
      ),
  );
  const quotable = candidates.filter(
    (candidate): candidate is Quotable => candidate.status === "quotable",
  );
  const unavailable = (
    reason: Extract<IssuerSelection["decision"], { status: "unavailable" }>["reason"],
  ) =>
    ({
      quotes: shownQuotes,
      selection: { candidates, decision: { status: "unavailable", reason } },
    }) as const;
  if (quotable.length === 0) return unavailable("NO_FRESH_ROUTES");
  if (quotable.length === 1) {
    const [{ token, quoteId }] = quotable;
    return {
      quotes: shownQuotes,
      selection: {
        candidates,
        decision: { status: "only_quotable", token, quoteId, reason: "ONLY_FRESH_ROUTE" },
      },
    };
  }

  const ranked = [...quotable].sort((a, b) => {
    const left = shownQuotes.find(
      (quote) => quote.status === "quoted" && quote.quoteId === a.quoteId,
    );
    const right = shownQuotes.find(
      (quote) => quote.status === "quoted" && quote.quoteId === b.quoteId,
    );
    const leftMin = left?.status === "quoted" ? BigInt(left.minimumOutputAtomic) : 0n;
    const rightMin = right?.status === "quoted" ? BigInt(right.minimumOutputAtomic) : 0n;
    if (leftMin === rightMin) return a.token < b.token ? -1 : 1;
    return leftMin > rightMin ? -1 : 1;
  });
  const winner = ranked[0];
  const winningQuote = shownQuotes.find(
    (quote) => quote.status === "quoted" && quote.quoteId === winner.quoteId,
  );
  if (!winningQuote || winningQuote.status !== "quoted" || !winningQuote.route) {
    return unavailable("MISSING_COMPARISON_DATA");
  }
  return {
    quotes: shownQuotes,
    selection: {
      candidates,
      decision: {
        status: "recommended",
        token: winner.token,
        quoteId: winner.quoteId,
        route: winningQuote.route,
        reason: "HIGHEST_PROCEEDS",
      },
    },
  };
}
