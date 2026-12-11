import "server-only";
import { randomUUID } from "node:crypto";
import { type IssuerToken } from "@1stocks/shared";
import {
  assertIsFullySignedTransaction,
  createKeyPairFromBytes,
  getAddressFromPublicKey,
  getBase64EncodedWireTransaction,
  getBase64Encoder,
  getSignatureFromTransaction,
  partiallySignTransaction,
  isSolanaError,
  SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE,
  type Address,
  type Blockhash,
} from "@solana/kit";
import { buildMockDevnetPurchase, verifyMockDevnetBuyer } from "@/lib/solana/mock-devnet-buy";
import { assessIssuers } from "./assessment";
import { MIN_BUY_ATOMIC, QUOTE_TTL_MS } from "./ledger";
import { readMockValue, signMockValue } from "./ledger-store";
import { mockQuoteProvider, priceBuy } from "./quote-provider";
import { adaptMockQuotes, stockOutputAtomic } from "./quote-adapter";
import { assertMockDevnet, mockDevnetAssets, mockDevnetRpc, rpcOptions } from "./devnet-config";
import { mockResponse } from "./session";

type Ticket = {
  id: string;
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

// At this budget even the 18-decimal AAPLB mint fits in an SPL u64.
const MAX_ORDER_ATOMIC = 1_000_000_000;

export async function getMockDevnetQuotes(amount: string, owner: Address) {
  const assets = mockDevnetAssets();
  const secret = process.env.SOLANA_MOCK_MINT_AUTHORITY_KEYPAIR;
  if (!assets || !secret) return mockResponse({ code: "QUOTE_NOT_CONFIGURED" }, 503);
  if (
    Number(amount) < MIN_BUY_ATOMIC ||
    Number(amount) > MAX_ORDER_ATOMIC ||
    owner === assets.operator
  ) {
    return mockResponse({ code: "INVALID_AMOUNT" }, 400);
  }
  await assertMockDevnet();
  const { value: lifetime } = await mockDevnetRpc
    .getLatestBlockhash({ commitment: "confirmed" })
    .send(rpcOptions());
  const fetchedAt = Date.now();
  const expiresAt = fetchedAt + QUOTE_TTL_MS;
  const priced = priceBuy(mockQuoteProvider.market(new Date(fetchedAt)), Number(amount));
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
  return mockResponse(
    adaptMockQuotes(
      amount,
      { offers, fetchedAt, expiresAt, scoring: assessIssuers(priced) },
      assets,
    ),
  );
}

export async function mockDevnetOrder(quoteId: string, buyerSigned?: string) {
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
    order.mint !== assets.stocks[order.token]?.mint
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
  if (!buyerSigned) {
    const dryRun = await mockDevnetRpc
      .simulateTransaction(getBase64EncodedWireTransaction(unsigned), {
        encoding: "base64",
        sigVerify: false,
        commitment: "confirmed",
      })
      .send(rpcOptions());
    return dryRun.value.err
      ? mockResponse({ code: "PREFLIGHT_FAILED" }, 409)
      : mockResponse({ transaction: getBase64EncodedWireTransaction(unsigned) });
  }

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
  if (Date.now() >= order.expiresAt) return mockResponse({ code: "QUOTE_EXPIRED" }, 409);
  const signed = await partiallySignTransaction([operator], buyer);
  assertIsFullySignedTransaction(signed);
  const signature = getSignatureFromTransaction(signed);
  try {
    await mockDevnetRpc
      .sendTransaction(getBase64EncodedWireTransaction(signed), {
        encoding: "base64",
        preflightCommitment: "confirmed",
      })
      .send(rpcOptions());
  } catch (error) {
    if (
      isSolanaError(error, SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE)
    ) {
      const status = (await mockDevnetRpc.getSignatureStatuses([signature]).send(rpcOptions()))
        .value[0];
      if (!status || status.err) return mockResponse({ code: "PREFLIGHT_FAILED" }, 409);
    }
    // A transport failure can arrive after broadcast. The client tracks the deterministic signature.
  }
  return mockResponse({ signature, lastValidBlockHeight: order.lastValidBlockHeight });
}
