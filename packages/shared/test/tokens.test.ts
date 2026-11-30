import assert from "node:assert/strict";
import test from "node:test";
import { quotedStock, tokenRegistry } from "../src";

test("only verified Solana quote candidates are offered for a buy quote", () => {
  assert.deepEqual(quotedStock.buyTokens, ["AAPLx", "AAPLon"]);
  for (const symbol of quotedStock.buyTokens) {
    const token = tokenRegistry[symbol];
    assert.equal(token.supportsQuotePreview, true);
    assert.equal(token.solanaMainnet.status, "verified");
    assert.match(token.solanaMainnet.mint.sourceUrl, /^https:\/\//);
    assert.deepEqual(token.solanaDevnet, { status: "unverified", mint: null });
  }
  assert.equal(tokenRegistry.AAPLB.supportsQuotePreview, false);
  assert.equal(tokenRegistry.AAPLB.solanaMainnet.mint, null);
});

test("mainnet and devnet USDC use distinct mints", () => {
  assert.notEqual(
    tokenRegistry.USDC.solanaMainnet.mint.address,
    tokenRegistry.USDC.solanaDevnet.mint.address,
  );
  assert.equal(tokenRegistry.USDC.solanaDevnet.mint.decimals, 6);
});
