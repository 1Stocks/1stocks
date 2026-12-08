import assert from "node:assert/strict";
import test from "node:test";
import {
  canPreviewStock,
  embeddedSolanaAddress,
  externalLoginWallet,
  isPrivyAppIdValid,
} from "../src/features/account/model/session-policy";

test("a configured Apple preview requires a signed-in session and supports the unconfigured quote demo", () => {
  assert.equal(canPreviewStock("signed-in"), true);
  assert.equal(canPreviewStock("unconfigured"), true);
  assert.equal(canPreviewStock("loading"), false);
  assert.equal(canPreviewStock("signed-out"), false);
  assert.equal(canPreviewStock("unavailable"), false);
  assert.equal(canPreviewStock("misconfigured"), false);
});

test("malformed Privy App IDs are rejected before mounting the SDK", () => {
  assert.equal(isPrivyAppIdValid("fixture-only-invalid-app"), false);
  assert.equal(isPrivyAppIdValid("x".repeat(25)), true);
});

test("restores the existing primary embedded Solana wallet without choosing an external or Ethereum wallet", () => {
  const primary = "28FQ5wVeihjGnZw93RctyAtUdtBdd6vGXWUkke49mEAw";
  const accounts = [
    { type: "wallet", chainType: "solana", walletClientType: "phantom", address: "external" },
    { type: "wallet", chainType: "ethereum", walletClientType: "privy", address: "ethereum" },
    {
      type: "wallet",
      chainType: "solana",
      walletClientType: "privy",
      address: "secondary",
      walletIndex: 2,
    },
    {
      type: "wallet",
      chainType: "solana",
      walletClientType: "privy-v2",
      address: primary,
      walletIndex: 0,
    },
  ];
  assert.equal(embeddedSolanaAddress(accounts), primary);
  assert.equal(embeddedSolanaAddress(accounts.slice(0, 2)), undefined);
  assert.equal(embeddedSolanaAddress(accounts.slice(2, 3)), "secondary");
});

test("keeps a verified external Solana wallet as the account wallet even if Privy previously created one", () => {
  const accounts = [
    { type: "wallet", chainType: "solana", walletClientType: "privy", address: "embedded" },
    { type: "wallet", chainType: "solana", walletClientType: "phantom", address: "phantom" },
  ];
  assert.deepEqual(externalLoginWallet(accounts), { address: "phantom", chain: "solana" });
  assert.equal(embeddedSolanaAddress(accounts), "embedded");
  assert.equal(externalLoginWallet(accounts.slice(0, 1)), undefined);
});

test("prefers the most recently verified external wallet and retains its EVM chain type", () => {
  const accounts = [
    {
      type: "wallet",
      chainType: "solana",
      walletClientType: "phantom",
      address: "phantom",
      latestVerifiedAt: new Date("2026-12-01"),
    },
    {
      type: "wallet",
      chainType: "ethereum",
      walletClientType: "rabby_wallet",
      address: "rabby",
      latestVerifiedAt: new Date("2026-12-02"),
    },
  ];
  assert.deepEqual(externalLoginWallet(accounts), { address: "rabby", chain: "ethereum" });
  assert.equal(embeddedSolanaAddress(accounts), undefined);
});
