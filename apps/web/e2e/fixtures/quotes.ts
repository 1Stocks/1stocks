import type { Page } from "@playwright/test";
import type { StockQuotesResponse } from "@1stocks/shared";

const idrxMint = "idrxZcP8xiKkYk6XGD4uz1dxEYCWSgKDHqgjsBbwDur";
const usdcMint = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const primaryMint = "XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp";
const secondaryMint = "123mYEnRLM2LLYsJW3K6oyYh8uP1fngj732iG638ondo";
const solanaChain = "1151111081099710";

type QuoteOptions = {
  expired?: boolean;
  noRoute?: boolean;
};

export function quoteFixture(amount: string, options: QuoteOptions = {}): StockQuotesResponse {
  const fetchedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + (options.expired ? -60_000 : 10 * 60_000)).toISOString();
  const primaryRoute = {
    id: "fixture-route-primary",
    issuer: "xstocks" as const,
    funding: { chainId: solanaChain, address: idrxMint },
    deployment: { chainId: solanaChain, address: primaryMint },
    provider: "fixture",
    tool: "fixture-router",
  };
  const input = {
    symbol: "IDRX" as const,
    mint: idrxMint,
    decimals: 2,
    amountAtomic: `${amount}00`,
  };

  if (options.noRoute) {
    return {
      source: "LI.FI",
      cluster: "solana-mainnet",
      mode: "quote-only",
      input,
      quotes: [
        { status: "unavailable", token: "AAPLx", code: "NO_ROUTE" },
        { status: "unavailable", token: "AAPLon", code: "NO_ROUTE" },
      ],
      selection: {
        candidates: [
          { token: "AAPLx", status: "excluded", reason: "NO_ROUTE" },
          { token: "AAPLon", status: "excluded", reason: "NO_ROUTE" },
          { token: "AAPLB", status: "excluded", reason: "JURISDICTION_RESTRICTED" },
        ],
        decision: { status: "unavailable", reason: "NO_FRESH_ROUTES" },
      },
    };
  }

  return {
    source: "LI.FI",
    cluster: "solana-mainnet",
    mode: "quote-only",
    input,
    quotes: [
      {
        status: "quoted",
        token: "AAPLx",
        quoteId: "fixture-primary",
        fetchedAt,
        expiresAt,
        router: "fixture-router",
        route: primaryRoute,
        output: {
          symbol: "AAPLx",
          mint: primaryMint,
          decimals: 8,
          amountAtomic: "1484931",
        },
        minimumOutputAtomic: "1400000",
        idrxPerToken: "0",
        feeCosts: [
          {
            name: "LIFI Fixed Fee",
            included: true,
            amount: { symbol: "IDRX", mint: idrxMint, decimals: 2, amountAtomic: "50000" },
          },
        ],
        gasCosts: [],
        costData: "reported",
      },
      {
        status: "quoted",
        token: "AAPLon",
        quoteId: "fixture-secondary",
        fetchedAt,
        expiresAt,
        router: "fixture-router",
        output: {
          symbol: "AAPLon",
          mint: secondaryMint,
          decimals: 9,
          amountAtomic: "14202516",
        },
        minimumOutputAtomic: "14000000",
        idrxPerToken: "0",
        feeCosts: [],
        gasCosts: [],
        costData: "partial",
      },
    ],
    selection: {
      candidates: [
        {
          token: "AAPLx",
          status: "quotable",
          quoteId: "fixture-primary",
          productEligibility: "unverified",
          receiveBufferBps: 100,
          gaps: ["ELIGIBILITY_UNVERIFIED"],
        },
        {
          token: "AAPLon",
          status: "quotable",
          quoteId: "fixture-secondary",
          productEligibility: "unverified",
          receiveBufferBps: 100,
          gaps: ["ELIGIBILITY_UNVERIFIED"],
        },
        { token: "AAPLB", status: "excluded", reason: "JURISDICTION_RESTRICTED" },
      ],
      decision: {
        status: "recommended",
        token: "AAPLx",
        quoteId: "fixture-primary",
        route: primaryRoute,
        reason: "LOWEST_VERIFIED_EXECUTION_COST",
      },
    },
    multichain: {
      mode: "indicative",
      productionEligibility: "UNKNOWN",
      financialComparison: "ABSTAIN",
      benchmark: {
        idrBudgetAtomic: `${amount}00`,
        conversion: "LI.FI IDRX to USDC on Solana",
        minimumUsdcAtomic: "6000000",
        expectedUsdcAtomic: "6100000",
        minimumRateUsdcPerIdrx: "0.00006",
        fetchedAt,
        expiresAt,
      },
      offers: [
        {
          token: "AAPLx",
          network: "Solana",
          status: "quoted",
          route: primaryRoute,
          funding: { symbol: "USDC", mint: usdcMint, decimals: 6, amountAtomic: "6000000" },
          fundingBasis: "solana-usdc",
          walletRequirements: {
            balance: "hypothetical",
            sourceWallet: "Solana",
            destinationWallet: "Solana",
            sourceGasAsset: "SOL",
            destinationGas: "same-chain",
          },
          shareExposure: null,
          output: {
            symbol: "AAPLx",
            mint: primaryMint,
            decimals: 8,
            amountAtomic: "1484931",
          },
          minimumOutputAtomic: "1400000",
          feeCosts: [],
          gasCosts: [],
          costData: "reported",
          fetchedAt,
          expiresAt,
        },
        { token: "AAPLon", network: "Ethereum", status: "unavailable", code: "NO_ROUTE" },
      ],
    },
  };
}

export function sellQuoteFixture(shares: string): StockQuotesResponse {
  const fetchedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 10 * 60_000).toISOString();
  const route = {
    id: "fixture-sell-route",
    issuer: "xstocks" as const,
    funding: { chainId: solanaChain, address: primaryMint },
    deployment: { chainId: solanaChain, address: primaryMint },
    provider: "fixture",
    tool: "fixture-router",
  };
  return {
    source: "LI.FI",
    cluster: "solana-mainnet",
    mode: "quote-only",
    side: "sell",
    tradedShares: shares,
    input: { symbol: "IDRX", mint: idrxMint, decimals: 2, amountAtomic: "0" },
    quotes: [
      {
        status: "quoted",
        token: "AAPLx",
        quoteId: "fixture-sell",
        fetchedAt,
        expiresAt,
        router: "fixture-router",
        route,
        output: { symbol: "IDRX", mint: idrxMint, decimals: 2, amountAtomic: "16213800" },
        spent: { symbol: "AAPLx", mint: primaryMint, decimals: 8, amountAtomic: "2812000" },
        minimumOutputAtomic: "16000000",
        idrxPerToken: "0",
        feeCosts: [],
        gasCosts: [],
        costData: "reported",
      },
      { status: "unavailable", token: "AAPLon", code: "NO_ROUTE" },
    ],
    selection: {
      candidates: [
        {
          token: "AAPLx",
          status: "quotable",
          quoteId: "fixture-sell",
          productEligibility: "unverified",
          receiveBufferBps: 100,
          gaps: ["ELIGIBILITY_UNVERIFIED"],
        },
        { token: "AAPLon", status: "excluded", reason: "NO_ROUTE" },
        { token: "AAPLB", status: "excluded", reason: "JURISDICTION_RESTRICTED" },
      ],
      decision: {
        status: "only_quotable",
        token: "AAPLx",
        quoteId: "fixture-sell",
        reason: "ONLY_FRESH_ROUTE",
      },
    },
  };
}

export async function mockQuotes(
  page: Page,
  build: (amount: string) => StockQuotesResponse = (amount) => quoteFixture(amount),
  sellBuild: (shares: string) => StockQuotesResponse = (shares) => sellQuoteFixture(shares),
) {
  await page.route("**/api/quotes/**", async (route) => {
    const params = new URL(route.request().url()).searchParams;
    const body =
      params.get("side") === "sell"
        ? sellBuild(params.get("amountShares") ?? "")
        : build(params.get("amountIdrx") ?? "");
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

export async function chooseHundredThousand(page: Page) {
  await page.getByRole("textbox", { name: "Jumlah" }).fill("100000");
}

export async function viewEstimate(page: Page) {
  await page.getByRole("button", { name: "Beli Apple" }).click();
}
