import assert from "node:assert/strict";
import test from "node:test";
import { amountSchema, parseAmount } from "../src/features/buy-stock/model/buy-schema";

test("amount schema accepts Indonesian and English grouping", () => {
  assert.equal(parseAmount("50.000"), "50000");
  assert.equal(parseAmount("50,000"), "50000");
  assert.equal(amountSchema.safeParse({ amount: "50.000" }).success, true);
  assert.equal(amountSchema.safeParse({ amount: "50,000" }).success, true);
  assert.equal(parseAmount("1.000.000"), "1000000");
  assert.equal(parseAmount("1,000,000"), "1000000");
});

test("amount schema keeps today's rupiah bounds and the message key", () => {
  assert.equal(amountSchema.safeParse({ amount: "1" }).success, true);
  assert.equal(amountSchema.safeParse({ amount: "999999999999" }).success, true);
  for (const invalid of ["", "0", "abc", "50,000.50", "1000000000000"]) {
    const result = amountSchema.safeParse({ amount: invalid });
    assert.equal(result.success, false, invalid);
    if (!result.success) assert.equal(result.error.issues[0]?.message, "invalidAmount");
  }
});
