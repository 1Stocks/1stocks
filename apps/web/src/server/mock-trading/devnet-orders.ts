import "server-only";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { type IssuerToken } from "@1stocks/shared";
import {
  assertIsFullySignedTransaction,
  createKeyPairFromBytes,
  getAddressFromPublicKey,
  getBase64EncodedWireTransaction,
  getBase64Encoder,
  isSolanaError,
  partiallySignTransaction,
  SOLANA_ERROR__RPC__TRANSPORT_HTTP_ERROR,
  type Address,
  type Blockhash,
} from "@solana/kit";
import { fetchAllMaybeMint, TOKEN_PROGRAM_ADDRESS } from "@solana-program/token";
import {
  buildMockDevnetPurchase,
  MAX_SPL_TOKEN_AMOUNT,
  verifyMockDevnetBuyer,
} from "@/lib/solana/mock-devnet-buy";
import { assessIssuers } from "./assessment";
import { MIN_BUY_ATOMIC, QUOTE_TTL_MS } from "./ledger";
import { readMockValue, signMockValue } from "./ledger-store";
import { readMockDevnetSaleBalances } from "./devnet-wallet";
import { mockQuoteProvider, priceBuy, priceIssuerSale } from "./quote-provider";
import {
  adaptMockQuotes,
  adaptMockSale,
  selectMockSales,
  stockOutputAtomic,
} from "./quote-adapter";
import { assertMockDevnet, mockDevnetAssets, mockDevnetRpc, rpcOptions } from "./devnet-config";
import { mockBuyQuoteResponse, mockResponse } from "./session";
import { submitDevnetTransaction } from "./submit-devnet-transaction";

type Ticket = {
  id: string;
  side?: "sell";
  owner: Address;
  operator: Address;
  idrx: Address;
  token: IssuerToken;
  mint: Address;
  payment: string;
  output: string;
  expiresAt: number;
  blockhash: Blockhash;
  lastValidBlockHeight: string;
};

export async function getMockDevnetQuotes(amount: string, owner: Address) {
  const assets = mockDevnetAssets();
  const secret = process.env.SOLANA_MOCK_MINT_AUTHORITY_KEYPAIR;
  if (!assets || !secret) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
  if (Number(amount) < MIN_BUY_ATOMIC || owner === assets.operator) {
    return mockResponse({ code: "INVALID_AMOUNT" }, 400);
  }
  await assertMockDevnet();
  const [{ value: lifetime }, mints] = await Promise.all([
    mockDevnetRpc.getLatestBlockhash({ commitment: "confirmed" }).send(rpcOptions()),
    fetchAllMaybeMint(
      mockDevnetRpc,
      Object.values(assets.stocks).map(({ mint }) => mint),
      { commitment: "confirmed", ...rpcOptions() },
    ),
  ]);
  const fetchedAt = Date.now();
  const expiresAt = fetchedAt + QUOTE_TTL_MS;
  const priced = priceBuy(
    mockQuoteProvider.market(new Date(fetchedAt), true),
    Number(amount),
  ).filter(({ token, tokenAtomic }) => {
    const stock = assets.stocks[token];
    const mint = mints.find((account) => account.address === stock.mint);
    return (
      mint?.exists &&
      mint.programAddress === TOKEN_PROGRAM_ADDRESS &&
      mint.data.decimals === stock.decimals &&
      Number.isSafeInteger(tokenAtomic) &&
      tokenAtomic > 0 &&
      mint.data.supply + BigInt(stockOutputAtomic(tokenAtomic, stock.decimals)) <=
        MAX_SPL_TOKEN_AMOUNT
    );
  });
  const offers = priced.map((offer) => {
    const stock = assets.stocks[offer.token];
    const order: Ticket = {
      id: randomUUID(),
      owner,
      operator: assets.operator,
      idrx: assets.idrx,
      token: offer.token,
      mint: stock.mint,
      payment: amount,
      output: stockOutputAtomic(offer.tokenAtomic, stock.decimals),
      expiresAt,
      blockhash: lifetime.blockhash,
      lastValidBlockHeight: String(lifetime.lastValidBlockHeight),
    };
    return { ...offer, quoteId: `devnet.${signMockValue(order, secret, "devnet-order")}` };
  });
  return mockBuyQuoteResponse(
    adaptMockQuotes(
      amount,
      { offers, fetchedAt, expiresAt, scoring: assessIssuers(priced) },
      assets,
    ),
  );
}

async function readSaleQuoteInputs(owner: Address) {
  async function read() {
    const controller = new AbortController();
    const options = {
      abortSignal: AbortSignal.any([rpcOptions().abortSignal, controller.signal]),
    };
    try {
      const [balances, blockhash] = await Promise.all([
        readMockDevnetSaleBalances(owner, options),
        mockDevnetRpc.getLatestBlockhash({ commitment: "confirmed" }).send(options),
        assertMockDevnet(options),
      ]);
      return [balances, blockhash] as const;
    } finally {
      controller.abort();
    }
  }

  try {
    return await read();
  } catch (error) {
    const status = isSolanaError(error, SOLANA_ERROR__RPC__TRANSPORT_HTTP_ERROR)
      ? error.context.statusCode
      : undefined;
    if (
      status !== 429 &&
      !(status !== undefined && status >= 500) &&
      !(error instanceof Error && ["TimeoutError", "AbortError", "TypeError"].includes(error.name))
    )
      throw error;

    await delay(250);
    return read();
  }
}

export async function getMockDevnetSale(shares: string, owner: Address) {
  const assets = mockDevnetAssets();
  const secret = process.env.SOLANA_MOCK_MINT_AUTHORITY_KEYPAIR;
  if (!assets || !secret) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
  if (owner === assets.operator) return mockResponse({ code: "INVALID_AMOUNT" }, 400);

  const [{ wallet, reserveAtomic }, { value: lifetime }] = await readSaleQuoteInputs(owner);
  const fetchedAt = Date.now();
  const expiresAt = fetchedAt + QUOTE_TTL_MS;
  const market = mockQuoteProvider.market(new Date(fetchedAt), true);

  const requestedShares = Number(shares);
  const eligibleIssuers = market.issuers.flatMap((issuer) => {
    const position = wallet.holdings.find(({ token }) => token === issuer.token);
    return position && requestedShares <= position.shares ? [{ issuer, position }] : [];
  });
  if (!eligibleIssuers.length) {
    return mockResponse({ code: "SELL_POSITION_LIMIT" }, 409);
  }

  const sales = eligibleIssuers.flatMap(({ issuer, position }) => {
    const sale = priceIssuerSale(market, issuer, requestedShares);
    return sale && Number.isSafeInteger(sale.amountAtomic) && sale.amountAtomic > 0
      ? [{ token: issuer.token, sale, position }]
      : [];
  });
  if (!sales.length) return mockResponse({ code: "SELL_TOO_SMALL" }, 400);

  const covered = sales.flatMap(({ token, sale, position }) => {
    const asset = assets.stocks[token];
    const amountAtomic = stockOutputAtomic(sale.tokenAtomic, asset.decimals);
    return BigInt(amountAtomic) <= BigInt(position.amountAtomic)
      ? [{ token, sale, asset, amountAtomic }]
      : [];
  });
  if (!covered.length) return mockResponse({ code: "SELL_POSITION_LIMIT" }, 409);

  const quotes = covered.flatMap(({ token, sale, asset, amountAtomic }) => {
    if (BigInt(sale.amountAtomic) > reserveAtomic) return [];
    const order: Ticket = {
      id: randomUUID(),
      side: "sell",
      owner,
      operator: assets.operator,
      token,
      idrx: assets.idrx,
      mint: asset.mint,
      payment: String(sale.amountAtomic),
      output: amountAtomic,
      expiresAt,
      blockhash: lifetime.blockhash,
      lastValidBlockHeight: String(lifetime.lastValidBlockHeight),
    };
    const quoteId = `devnet.${signMockValue(order, secret, "devnet-order")}`;
    return [adaptMockSale({ ...sale, token, quoteId }, fetchedAt, expiresAt, assets)];
  });
  const data = selectMockSales(shares, quotes, "solana-devnet");
  return data ? mockResponse(data) : mockResponse({ code: "SELL_RESERVE_LOW" }, 409);
}

export async function mockDevnetOrder(
  quoteId: string,
  proof?:
    | string
    | ((order: { owner: Address; transaction: string; expiresAt: number }) => Promise<string>),
) {
  const assets = mockDevnetAssets();
  const secret = process.env.SOLANA_MOCK_MINT_AUTHORITY_KEYPAIR;
  if (!assets || !secret) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
  const order =
    quoteId.startsWith("devnet.") &&
    readMockValue<Ticket>(quoteId.slice(7), secret, "devnet-order");
  if (
    !order ||
    order.operator !== assets.operator ||
    order.idrx !== assets.idrx ||
    order.mint !== assets.stocks[order.token]?.mint ||
    Number(order.payment) < (order.side === "sell" ? 1 : MIN_BUY_ATOMIC)
  ) {
    return mockResponse({ code: "INVALID_QUOTE" }, 400);
  }
  if (Date.now() >= order.expiresAt) return mockResponse({ code: "QUOTE_EXPIRED" }, 409);
  await assertMockDevnet();
  const unsigned = await buildMockDevnetPurchase({
    ...order,
    stock: assets.stocks[order.token],
    payment: BigInt(order.payment),
    output: BigInt(order.output),
    lastValidBlockHeight: BigInt(order.lastValidBlockHeight),
  });
  const transaction = getBase64EncodedWireTransaction(unsigned);
  if (typeof proof !== "string") {
    const dryRun = await mockDevnetRpc
      .simulateTransaction(transaction, {
        encoding: "base64",
        sigVerify: false,
        commitment: "confirmed",
      })
      .send(rpcOptions());
    if (dryRun.value.err) return mockResponse({ code: "PREFLIGHT_FAILED" }, 409);
    if (!proof) return mockResponse({ transaction });
  }

  if (!proof) return mockResponse({ code: "INVALID_SIGNATURE" }, 400);
  const buyerSigned =
    typeof proof === "function"
      ? await proof({ owner: order.owner, expiresAt: order.expiresAt, transaction })
      : proof;
  const buyer = await verifyMockDevnetBuyer(
    unsigned,
    new Uint8Array(getBase64Encoder().encode(buyerSigned)),
    order.owner,
  ).catch(() => null);
  if (!buyer) return mockResponse({ code: "INVALID_SIGNATURE" }, 400);
  const operator = await createKeyPairFromBytes(Uint8Array.from(JSON.parse(secret)));
  if ((await getAddressFromPublicKey(operator.publicKey)) !== assets.operator) {
    return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
  }
  const signed = await partiallySignTransaction([operator], buyer);
  assertIsFullySignedTransaction(signed);
  if (Date.now() >= order.expiresAt) return mockResponse({ code: "QUOTE_EXPIRED" }, 409);
  const submission = await submitDevnetTransaction(signed);
  return "code" in submission
    ? mockResponse(submission, 409)
    : mockResponse({ ...submission, lastValidBlockHeight: order.lastValidBlockHeight });
}
