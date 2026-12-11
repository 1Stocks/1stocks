import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import {
  generateKeyPair,
  getAddressFromPublicKey,
  getBase64EncodedWireTransaction,
  getBase64Encoder,
  getTransactionDecoder,
  partiallySignTransaction,
  signature,
  type Signature,
  type Transaction,
} from "@solana/kit";
import type { TradingQuotes } from "../src/types/quote.types";
import type { MockDevnetSubmission } from "../src/types/mock-devnet.types";
import {
  assertMockDevnet,
  mockDevnetAssets,
  mockDevnetEnabled,
  mockDevnetRpc,
  rpcOptions,
} from "../src/server/mock-trading/devnet-config";
import {
  depositWireTransaction,
  submitDepositTransaction,
} from "../src/server/mock-trading/devnet-deposit";
import { getMockDevnetQuotes, mockDevnetOrder } from "../src/server/mock-trading/devnet-orders";
import { readMockDevnetWallet } from "../src/server/mock-trading/devnet-wallet";
import { readMockDevnetHistory } from "../src/server/mock-trading/devnet-history";

async function waitForConfirmation(transaction: Signature) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const { value } = await mockDevnetRpc
      .getSignatureStatuses([transaction], { searchTransactionHistory: true })
      .send(rpcOptions());
    const status = value[0];
    assert.ok(!status?.err, "The transaction failed on Devnet");
    if (status?.confirmationStatus === "confirmed" || status?.confirmationStatus === "finalized") {
      return;
    }
    await delay(1_000);
  }
  throw new Error("Timed out waiting for confirmed Devnet status");
}

async function run() {
  assert.equal(process.env.RUN_1STOCKS_DEVNET_SMOKE, "true", "Explicit Devnet opt-in is required");
  assert.ok(mockDevnetEnabled(), "Enable the 1Stocks mock Devnet mode");
  const assets = mockDevnetAssets();
  const secret = process.env.SOLANA_MOCK_MINT_AUTHORITY_KEYPAIR;
  assert.ok(assets && secret, "Configure the demo mints and the Devnet operator");
  await assertMockDevnet();

  const buyer = await generateKeyPair();
  const owner = await getAddressFromPublicKey(buyer.publicKey);
  const sign = async (message: Transaction) =>
    getBase64EncodedWireTransaction(await partiallySignTransaction([buyer], message));
  const before = await readMockDevnetWallet(owner);
  assert.equal(before.balanceAtomic, "0");
  assert.equal(before.holdings.length, 0);

  const depositAmount = 100_000;
  const { value } = await mockDevnetRpc
    .getLatestBlockhash({ commitment: "confirmed" })
    .send(rpcOptions());
  const deposit = {
    id: randomUUID(),
    amountIdr: depositAmount,
    idrx: assets.idrx,
    operator: assets.operator,
    owner,
    blockhash: value.blockhash,
    lastValidBlockHeight: String(value.lastValidBlockHeight),
  };
  const expiresAt = Date.now() + 45_000;
  const depositSigned = await sign(await depositWireTransaction(deposit));
  const deposited = await submitDepositTransaction(deposit, depositSigned, secret, expiresAt);
  assert.ok(deposited.signature, "The demo IDRX deposit was not accepted");
  await waitForConfirmation(deposited.signature);
  const depositRetry = await submitDepositTransaction(deposit, depositSigned, secret, expiresAt);
  assert.ok("signature" in depositRetry && depositRetry.signature === deposited.signature);
  assert.equal((await readMockDevnetWallet(owner)).balanceAtomic, String(depositAmount * 100));

  const purchaseAtomic = "5000000";
  const quotes = await getMockDevnetQuotes(purchaseAtomic, owner);
  assert.ok(quotes.ok, "Devnet quotes are unavailable");
  const comparison: TradingQuotes = await quotes.json();
  assert.equal(comparison.cluster, "solana-devnet");
  const recommendation = comparison.selection.decision;
  assert.notEqual(
    recommendation.status,
    "unavailable",
    "A recommendation is required for this smoke test",
  );
  const quote = comparison.quotes.find(
    (candidate) =>
      candidate.status === "quoted" &&
      (recommendation.status === "unavailable" || candidate.token !== recommendation.token),
  );
  assert.ok(quote?.status === "quoted", "An alternate issuer must be available");
  const prepared = await mockDevnetOrder(quote.quoteId);
  assert.ok(prepared.ok, "Purchase preflight did not pass");
  const { transaction }: { transaction: string } = await prepared.json();
  const orderSigned = await sign(
    getTransactionDecoder().decode(getBase64Encoder().encode(transaction)),
  );
  const sent = await mockDevnetOrder(quote.quoteId, orderSigned);
  assert.ok(sent.ok, "The stock purchase was not accepted");
  const bought: MockDevnetSubmission = await sent.json();
  await waitForConfirmation(signature(bought.signature));
  const replay = await mockDevnetOrder(quote.quoteId, orderSigned);
  assert.ok(replay.ok, "The order retry could not be reconciled");
  assert.equal((await replay.json()).signature, bought.signature);

  const portfolio = await readMockDevnetWallet(owner);
  assert.equal(portfolio.balanceAtomic, String(depositAmount * 100 - Number(purchaseAtomic)));
  assert.equal(portfolio.holdings.length, 1);
  assert.equal(portfolio.holdings[0].token, quote.token);
  assert.equal(portfolio.holdings[0].amountAtomic, quote.output.amountAtomic);
  const history = await readMockDevnetHistory(owner);
  assert.deepEqual(
    history.map(({ signature }) => signature).sort(),
    [bought.signature, deposited.signature].sort(),
  );
  assert.ok(history.some((row) => row.type === "deposit" && row.amount === depositAmount));
  assert.ok(
    history.some(
      (row) =>
        row.type === "buy" &&
        row.amount === Number(purchaseAtomic) / 100 &&
        row.token === quote.token,
    ),
  );
  console.log(
    "Devnet deposit, alternate issuer purchase, single settlement, portfolio and history verified.",
  );
  console.log(
    JSON.stringify({
      owner,
      token: quote.token,
      deposit: deposited.signature,
      purchase: bought.signature,
    }),
  );
}

void run().catch((error: unknown) => {
  // RPC exceptions can embed provider URLs. Keep the opt-in report free of credentials.
  console.error(
    error instanceof assert.AssertionError ? error.message : "Devnet smoke check failed",
  );
  process.exitCode = 1;
});
