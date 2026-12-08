import assert from "node:assert/strict";
import test from "node:test";
import {
  address,
  blockhash,
  generateKeyPairSigner,
  getTransactionEncoder,
  isFullySignedTransaction,
  partiallySignTransaction,
} from "@solana/kit";
import { buildDemoBuy, verifyDemoBuySignature } from "../src/lib/solana/devnet-buy";

test("the buyer can only approve the reviewed two-party order, including with wallets that return their own signature only", async () => {
  const [buyer, inventory] = await Promise.all([generateKeyPairSigner(), generateKeyPairSigner()]);
  const terms = {
    buyer: buyer.address,
    inventory: inventory.address,
    fundingMint: address("35Tj3MVV2tRXsD8FFptWnrw1qGxQUeghDkRjPFSLcegg"),
    stockMint: address("524FsJdHoEbKvsJXtUr8tKpy6ebt3JrmmmqFGQ6JZ8eg"),
    payment: 10000000n,
    received: 25000000n,
    stockDecimals: 9,
  };
  const lifetime = {
    blockhash: blockhash("11111111111111111111111111111111"),
    lastValidBlockHeight: 1n,
  };
  const tx = await buildDemoBuy(terms, lifetime);
  const offer = await partiallySignTransaction([inventory.keyPair], tx);
  const inventorySig = offer.signatures[inventory.address]!;
  const encode = async (order: typeof tx) =>
    new Uint8Array(
      getTransactionEncoder().encode(await partiallySignTransaction([buyer.keyPair], order)),
    );
  assert.ok(
    isFullySignedTransaction(
      await verifyDemoBuySignature(
        tx,
        await encode(tx),
        buyer.address,
        inventory.address,
        inventorySig,
      ),
    ),
  );
  await assert.rejects(
    verifyDemoBuySignature(
      tx,
      await encode(await buildDemoBuy({ ...terms, payment: terms.payment + 1n }, lifetime)),
      buyer.address,
      inventory.address,
      inventorySig,
    ),
  );
  await assert.rejects(
    verifyDemoBuySignature(
      tx,
      new Uint8Array(getTransactionEncoder().encode(offer)),
      buyer.address,
      inventory.address,
      inventorySig,
    ),
  );
  await assert.rejects(buildDemoBuy({ ...terms, received: 0n }, lifetime));
  await assert.rejects(buildDemoBuy({ ...terms, stockMint: terms.fundingMint }, lifetime));
  await assert.rejects(buildDemoBuy({ ...terms, received: 1n << 64n }, lifetime));
});
