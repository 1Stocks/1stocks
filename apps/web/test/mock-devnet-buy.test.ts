import assert from "node:assert/strict";
import test from "node:test";
import {
  address,
  type Address,
  blockhash,
  generateKeyPairSigner,
  getCompiledTransactionMessageDecoder,
  getTransactionEncoder,
  isFullySignedTransaction,
  partiallySignTransaction,
} from "@solana/kit";
import { findAssociatedTokenPda, TOKEN_PROGRAM_ADDRESS } from "@solana-program/token";
import {
  buildMockDevnetPurchase,
  TOKEN_2022_PROGRAM,
  verifyMockDevnetBuyer,
} from "../src/lib/solana/mock-devnet-buy";

test("a sponsored mock purchase signs the IDRX transfer and stock mint together", async () => {
  const [buyer, operator] = await Promise.all([generateKeyPairSigner(), generateKeyPairSigner()]);
  const terms = {
    owner: buyer.address,
    operator: operator.address,
    idrx: address("3ZpwSH9MRfdAvd1A36p4fFiybyoyzZXJqVP52UdMC9HX"),
    stock: { mint: address("3oxFFYqVYVzrw17guG8ReTzAGQ713iVEM3bRxibz1PJz"), decimals: 18 },
    payment: 100_000_000n,
    output: 164_000_000_000_000_000n,
    blockhash: blockhash("11111111111111111111111111111111"),
    lastValidBlockHeight: 1n,
    id: "purchase",
  };
  const tx = await buildMockDevnetPurchase(terms);
  const message = getCompiledTransactionMessageDecoder().decode(tx.messageBytes);
  if (message.version !== 0) assert.fail("Expected a v0 Solana message");
  assert.equal(message.staticAccounts[0], operator.address);
  assert.equal(message.staticAccounts[1], buyer.address);
  assert.equal(message.instructions.length, 5);
  for (const [index, program, opcode, amount, decimals] of [
    [2, TOKEN_2022_PROGRAM, 12, terms.payment, 2],
    [3, TOKEN_PROGRAM_ADDRESS, 14, terms.output, 18],
  ] as const) {
    const instruction: (typeof message.instructions)[number] = message.instructions[index];
    assert.equal(message.staticAccounts[instruction.programAddressIndex], program);
    const data = Buffer.from(instruction.data!);
    assert.equal(data[0], opcode);
    assert.equal(data.readBigUInt64LE(1), amount);
    assert.equal(data[9], decimals);
  }

  const encode = (value: typeof tx) => new Uint8Array(getTransactionEncoder().encode(value));
  const signedByBuyer = await partiallySignTransaction([buyer.keyPair], tx);
  const verified = await verifyMockDevnetBuyer(tx, encode(signedByBuyer), buyer.address);
  const signedByBoth = await partiallySignTransaction([operator.keyPair], verified);
  assert.ok(isFullySignedTransaction(signedByBoth));
  const retried = await buildMockDevnetPurchase(terms);
  assert.deepEqual(retried.messageBytes, tx.messageBytes);

  const changed = await buildMockDevnetPurchase({ ...terms, payment: terms.payment + 1n });
  const changedSigned = await partiallySignTransaction([buyer.keyPair], changed);
  await assert.rejects(verifyMockDevnetBuyer(tx, encode(changedSigned), buyer.address));
  await assert.rejects(verifyMockDevnetBuyer(tx, encode(tx), buyer.address));
});

test("a mock sale moves existing stock and only pays out the quoted IDRX from the operator", async () => {
  const [user, operator] = await Promise.all([generateKeyPairSigner(), generateKeyPairSigner()]);
  const idrx = address("3ZpwSH9MRfdAvd1A36p4fFiybyoyzZXJqVP52UdMC9HX");
  const stock = { mint: address("3oxFFYqVYVzrw17guG8ReTzAGQ713iVEM3bRxibz1PJz"), decimals: 18 };
  const tx = await buildMockDevnetPurchase({
    side: "sell",
    owner: user.address,
    operator: operator.address,
    idrx,
    stock,
    payment: 100_000_000n,
    output: 160_000_000_000_000_000n,
    blockhash: blockhash("11111111111111111111111111111111"),
    lastValidBlockHeight: 1n,
    id: "sale",
  });
  const message = getCompiledTransactionMessageDecoder().decode(tx.messageBytes);
  if (message.version !== 0) assert.fail("Expected a v0 Solana message");
  assert.equal(message.staticAccounts[0], operator.address);

  for (const [index, from, to, mint, program, amount] of [
    [2, operator.address, user.address, idrx, TOKEN_2022_PROGRAM, 100_000_000n],
    [
      3,
      user.address,
      operator.address,
      stock.mint,
      TOKEN_PROGRAM_ADDRESS,
      160_000_000_000_000_000n,
    ],
  ] as const) {
    const [source, destination] = await Promise.all(
      [from, to].map((owner) => findAssociatedTokenPda({ owner, mint, tokenProgram: program })),
    );
    const instruction: (typeof message.instructions)[number] = message.instructions[index];
    const accounts: Address[] | undefined = instruction.accountIndices?.map(
      (account) => message.staticAccounts[account],
    );
    assert.deepEqual(accounts, [source[0], mint, destination[0], from]);
    assert.equal(message.staticAccounts[instruction.programAddressIndex], program);
    const data = Buffer.from(instruction.data!);
    assert.equal(data[0], 12);
    assert.equal(data.readBigUInt64LE(1), amount);
  }
  const signed = await partiallySignTransaction([user.keyPair, operator.keyPair], tx);
  assert.ok(isFullySignedTransaction(signed));
});
