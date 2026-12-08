import {
  SOLANA_MAINNET_LIFI_CHAIN_ID,
  tokenRegistry,
  type BuyToken,
  type StockQuoteResult,
  type StockQuotesResponse,
  type QuoteErrorCode,
} from "@1stocks/shared";
import { findSupportedStock, type SupportedSymbol } from "@1stocks/asset-catalog/supported-stocks";
import { createMultichainQuotePreview } from "./multichain-quotes";
import { isAtomic, normalizeLifiFees } from "./lifi-quote-data";
import {
  previewRoute,
  selectIssuer,
  selectSellIssuer,
  type IssuerEvidenceByToken,
} from "./issuer-selection";

const QUOTE_URL = "https://li.quest/v1/quote";
const IDRX = tokenRegistry.IDRX.solanaMainnet.mint;
const QUOTE_TTL_MS = 30_000;
const FAILURE_TTL_MS = 3_000;
const CACHE_LIMIT = 256;
const MAX_IN_FLIGHT = 16;
const BASE58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export function isSolanaPublicAddress(address: string): boolean {
  if (address.length < 32 || address.length > 44) return false;
  let value = 0n;
  for (const character of address) {
    const digit = BASE58.indexOf(character);
    if (digit === -1) return false;
    value = value * 58n + BigInt(digit);
  }
  const zeros = address.match(/^1*/)?.[0].length ?? 0;
  const bytes = value === 0n ? 0 : Math.ceil(value.toString(16).length / 2);
  return zeros + bytes === 32;
}

export function readIdrxAmount(value: string | null): string | null {
  if (!value || !/^\d{1,12}(?:\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  const amount = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
  return amount > 0n ? amount.toString() : null;
}

/** Canonical share amount, up to 8 decimal places, or null when it is not a positive amount. */
export function readShareAmount(value: string | null): string | null {
  if (!value || !/^\d{1,9}(?:\.\d{1,8})?$/.test(value)) return null;
  const [wholeRaw, fractionRaw = ""] = value.split(".");
  if (wholeRaw.length > 1 && wholeRaw.startsWith("0")) return null;
  const fraction = fractionRaw.replace(/0+$/, "");
  const whole = wholeRaw.replace(/^0+(?=\d)/, "");
  if (whole === "0" && fraction === "") return null;
  return fraction ? `${whole}.${fraction}` : whole;
}

export function shareToAtomic(shares: string, decimals: number): string {
  const canonical = readShareAmount(shares);
  if (!canonical || decimals < 0 || decimals > 18) return "0";
  const [whole, fraction = ""] = canonical.split(".");
  const digits = (fraction + "0".repeat(decimals)).slice(0, decimals);
  return (BigInt(whole) * 10n ** BigInt(decimals) + BigInt(digits || "0")).toString();
}

type LifiToken = { address?: string; decimals?: number; symbol?: string; chainId?: number };
type LifiQuote = {
  id?: string;
  tool?: string;
  action?: { fromToken?: LifiToken; toToken?: LifiToken; fromAmount?: string };
  estimate?: { toAmount?: string; toAmountMin?: string; feeCosts?: unknown; gasCosts?: unknown };
};
type Options = {
  symbol: SupportedSymbol;
  fromAddress: string;
  apiKey?: string;
  multichainPreview?: boolean;
  fetcher?: typeof fetch;
  now?: () => number;
};
type CacheEntry = { result: StockQuoteResult; until: number };
type Direction = "buy" | "sell";

function pricePerToken(idrxAtomic: bigint, tokenAtomic: bigint, tokenDecimals: number) {
  if (tokenAtomic === 0n) return null;
  const hundredths = (idrxAtomic * 10n ** BigInt(tokenDecimals) + tokenAtomic / 2n) / tokenAtomic;
  return `${hundredths / 100n}.${(hundredths % 100n).toString().padStart(2, "0")}`;
}

function normalizeQuote(
  raw: unknown,
  token: BuyToken,
  amount: string,
  timestamp: number,
  direction: Direction,
): StockQuoteResult {
  const mint = tokenRegistry[token].solanaMainnet.mint;
  const quote = raw as LifiQuote | null;
  const action = quote?.action;
  const estimated = quote?.estimate;
  const fromMint = direction === "buy" ? IDRX : mint;
  const toMint = direction === "buy" ? mint : IDRX;
  if (
    typeof quote?.id !== "string" ||
    !quote.id ||
    action?.fromToken?.address !== fromMint.address ||
    action.fromToken.decimals !== fromMint.decimals ||
    action.fromToken.chainId !== SOLANA_MAINNET_LIFI_CHAIN_ID ||
    action.fromAmount !== amount ||
    action.toToken?.address !== toMint.address ||
    action.toToken.decimals !== toMint.decimals ||
    action.toToken.chainId !== SOLANA_MAINNET_LIFI_CHAIN_ID ||
    !isAtomic(estimated?.toAmount) ||
    !isAtomic(estimated.toAmountMin)
  ) {
    return { status: "unavailable", token, code: "UPSTREAM_ERROR" };
  }
  const output = BigInt(estimated.toAmount);
  if (!output || BigInt(estimated.toAmountMin) > output) {
    return { status: "unavailable", token, code: "UPSTREAM_ERROR" };
  }

  const idrxAtomic = direction === "buy" ? BigInt(amount) : output;
  const tokenAtomic = direction === "buy" ? output : BigInt(amount);
  const price = pricePerToken(idrxAtomic, tokenAtomic, mint.decimals);
  if (!price) return { status: "unavailable", token, code: "UPSTREAM_ERROR" };
  const tool = typeof quote.tool === "string" ? quote.tool : null;
  const feeCosts = normalizeLifiFees(estimated.feeCosts, [SOLANA_MAINNET_LIFI_CHAIN_ID], "fee");
  const gasCosts = normalizeLifiFees(estimated.gasCosts, [SOLANA_MAINNET_LIFI_CHAIN_ID], "gas");
  const buyRoute = previewRoute(token, quote.id, tool);
  const route =
    direction === "sell"
      ? {
          ...buyRoute,
          funding: { chainId: buyRoute.deployment.chainId, address: mint.address },
        }
      : buyRoute;
  const quoted = {
    status: "quoted" as const,
    token,
    quoteId: quote.id,
    fetchedAt: new Date(timestamp).toISOString(),
    expiresAt: new Date(timestamp + QUOTE_TTL_MS).toISOString(),
    router: tool,
    route,
    output:
      direction === "buy"
        ? {
            symbol: token,
            mint: mint.address,
            decimals: mint.decimals,
            amountAtomic: estimated.toAmount,
          }
        : {
            symbol: "IDRX" as const,
            mint: IDRX.address,
            decimals: IDRX.decimals,
            amountAtomic: estimated.toAmount,
          },
    minimumOutputAtomic: estimated.toAmountMin,
    idrxPerToken: price,
    feeCosts: feeCosts.items,
    gasCosts: gasCosts.items,
    costData: feeCosts.complete && gasCosts.complete ? ("reported" as const) : ("partial" as const),
  };
  if (direction === "buy") return quoted;
  return {
    ...quoted,
    spent: {
      symbol: token,
      mint: mint.address,
      decimals: mint.decimals,
      amountAtomic: amount,
    },
  };
}

export function createStockQuoteService({
  symbol,
  fromAddress,
  apiKey,
  multichainPreview = false,
  fetcher = fetch,
  now = Date.now,
}: Options) {
  const stock = findSupportedStock(symbol);
  if (!stock) throw new Error("unsupported-symbol");
  const quotedSymbol = stock.symbol;
  const cache = new Map<string, CacheEntry>();
  const inFlight = new Map<string, Promise<StockQuoteResult>>();
  const rateLimit = { until: 0 };
  const getMultichainPreview = multichainPreview
    ? createMultichainQuotePreview({ symbol: quotedSymbol, apiKey, fetcher, now, rateLimit })
    : null;

  async function request(
    token: BuyToken,
    amount: string,
    direction: Direction,
  ): Promise<StockQuoteResult> {
    const mint = tokenRegistry[token].solanaMainnet.mint;
    const params = new URLSearchParams({
      fromChain: String(SOLANA_MAINNET_LIFI_CHAIN_ID),
      toChain: String(SOLANA_MAINNET_LIFI_CHAIN_ID),
      fromToken: direction === "buy" ? IDRX.address : mint.address,
      toToken: direction === "buy" ? mint.address : IDRX.address,
      fromAmount: amount,
      fromAddress,
    });
    const signal = AbortSignal.timeout(7_000);
    const unavailable = (code: QuoteErrorCode): StockQuoteResult => ({
      status: "unavailable",
      token,
      code,
    });
    try {
      const response = await fetcher(`${QUOTE_URL}?${params}`, {
        signal,
        cache: "no-store",
        headers: apiKey ? { "x-lifi-api-key": apiKey } : undefined,
      });
      if (response.status === 429) {
        const seconds = Number(response.headers.get("retry-after"));
        rateLimit.until = Math.max(
          rateLimit.until,
          now() + 1_000 * Math.max(3, Math.min(seconds || 3, 60)),
        );
        return unavailable("RATE_LIMITED");
      }
      if (!response.ok) {
        const error: { code?: unknown } | null = await response.json().catch(() => null);
        if (error?.code === 1002 || error?.code === "NO_QUOTE") return unavailable("NO_ROUTE");
        return unavailable("UPSTREAM_ERROR");
      }
      return normalizeQuote(await response.json(), token, amount, now(), direction);
    } catch (error) {
      const timeout = signal.aborted || (error instanceof Error && error.name === "TimeoutError");
      return unavailable(timeout ? "TIMEOUT" : "UPSTREAM_ERROR");
    }
  }

  function getQuote(
    token: BuyToken,
    amount: string,
    direction: Direction,
  ): Promise<StockQuoteResult> {
    const key = `${direction}:${token}:${amount}`;
    const hit = cache.get(key);
    if (hit && hit.until > now()) return Promise.resolve(hit.result);
    cache.delete(key);
    const active = inFlight.get(key);
    if (active) return active;
    if (rateLimit.until > now())
      return Promise.resolve({ status: "unavailable", token, code: "RATE_LIMITED" });
    if (inFlight.size >= MAX_IN_FLIGHT)
      return Promise.resolve({ status: "unavailable", token, code: "BUSY" });

    const pending = request(token, amount, direction)
      .then((result) => {
        const until =
          result.status === "quoted" ? Date.parse(result.expiresAt) : now() + FAILURE_TTL_MS;
        if (cache.size >= CACHE_LIMIT) {
          const oldest = cache.keys().next();
          if (!oldest.done) cache.delete(oldest.value);
        }
        cache.set(key, { result, until });
        return result;
      })
      .finally(() => inFlight.delete(key));
    inFlight.set(key, pending);
    return pending;
  }

  async function getStockQuotes(
    amount: string,
    evidence?: IssuerEvidenceByToken,
  ): Promise<StockQuotesResponse> {
    const [evaluation, multichain] = await Promise.all([
      selectIssuer(amount, (token) => getQuote(token, amount, "buy"), now, evidence, quotedSymbol),
      getMultichainPreview?.(amount),
    ]);
    return {
      source: "LI.FI",
      cluster: "solana-mainnet",
      mode: "quote-only",
      side: "buy",
      input: { symbol: "IDRX", mint: IDRX.address, decimals: IDRX.decimals, amountAtomic: amount },
      ...evaluation,
      ...(multichain && { multichain }),
    };
  }

  async function getStockSellQuotes(
    shares: string,
    evidence?: IssuerEvidenceByToken,
  ): Promise<StockQuotesResponse> {
    const canonical = readShareAmount(shares);
    if (!canonical) throw new Error("invalid-share-amount");
    const evaluation = await selectSellIssuer(
      canonical,
      (token) =>
        getQuote(
          token,
          shareToAtomic(canonical, tokenRegistry[token].solanaMainnet.mint.decimals),
          "sell",
        ),
      now,
      evidence,
      quotedSymbol,
    );
    return {
      source: "LI.FI",
      cluster: "solana-mainnet",
      mode: "quote-only",
      side: "sell",
      tradedShares: canonical,
      input: { symbol: "IDRX", mint: IDRX.address, decimals: IDRX.decimals, amountAtomic: "0" },
      ...evaluation,
    };
  }

  return { getStockQuotes, getStockSellQuotes };
}
