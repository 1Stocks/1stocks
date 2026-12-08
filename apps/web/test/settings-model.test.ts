import assert from "node:assert/strict";
import test from "node:test";
import {
  chainDotClass,
  isSlippageOption,
  supportedChains,
} from "../src/features/settings/model/advanced-settings";
import { deviceBrowser, devicePlatform } from "../src/features/settings/model/device-label";
import {
  canContinueExport,
  exportKeyReducer,
  initialExportKeyState,
} from "../src/features/settings/model/export-key";
import { payoutAccountSchema } from "../src/features/settings/model/payout-account-schema";
import {
  appendPayoutAccount,
  maskAccountNumber,
  mockPayoutAccounts,
  withoutAccount,
  withPrimary,
} from "../src/features/settings/model/payout-accounts.mock";
import {
  complianceView,
  parseComplianceStatus,
} from "../src/features/settings/model/profile-compliance";
import { isSettingsNavActive } from "../src/features/settings/model/settings-nav";

test("settings nav is active only for the current section", () => {
  assert.equal(isSettingsNavActive("/settings", "/settings"), true);
  assert.equal(isSettingsNavActive("/settings/security", "/settings"), false);
  assert.equal(isSettingsNavActive("/settings/security", "/settings/security"), true);
  assert.equal(isSettingsNavActive("/settings/export-key", "/settings/security"), false);
  assert.equal(isSettingsNavActive("/help", "/help"), true);
});

test("compliance preview falls back to the verified Indonesian record", () => {
  assert.equal(parseComplianceStatus(undefined), "verified");
  assert.equal(parseComplianceStatus("nope"), "verified");
  assert.equal(parseComplianceStatus("review"), "review");
  assert.equal(complianceView("verified").blocked, false);
  assert.equal(complianceView("verified").summary, "verified");
  assert.equal(complianceView("review").checks[3]?.detail, "inReview");
  assert.equal(complianceView("us-person").blocked, true);
  assert.equal(complianceView("us-person").checks[3]?.detail, "usCitizenship");
  assert.equal(complianceView("indicia").checks[2]?.detail, "foundConfirmed");
});

test("payout book masks numbers and keeps a primary account", () => {
  assert.equal(maskAccountNumber("1234564821"), "****4821");
  const primary = withPrimary(mockPayoutAccounts, "mandiri-0937");
  assert.deepEqual(
    primary.filter((account) => account.primary).map((account) => account.id),
    ["mandiri-0937"],
  );
  const removed = withoutAccount(mockPayoutAccounts, "bca-4821");
  assert.equal(removed[0]?.primary, true);
  assert.equal(
    removed.some((account) => account.id === "bca-4821"),
    false,
  );
  assert.deepEqual(withoutAccount([], "missing"), []);
  const added = appendPayoutAccount([], { providerId: "bni", accountNumber: "1234567890" });
  assert.equal(added[0]?.primary, true);
  assert.equal(
    payoutAccountSchema.safeParse({ kind: "bank", providerId: "bca", accountNumber: "12" }).success,
    false,
  );
  assert.equal(
    payoutAccountSchema.safeParse({
      kind: "ewallet",
      providerId: "gopay",
      accountNumber: "081234567890",
    }).success,
    true,
  );
});

test("export key stays on the warning until both confirmations are checked", () => {
  const offline = exportKeyReducer(initialExportKeyState, { type: "toggle-offline" });
  assert.equal(canContinueExport(offline), false);
  assert.equal(exportKeyReducer(offline, { type: "continue" }).step, "warning");
  const ready = exportKeyReducer(offline, { type: "toggle-risk" });
  assert.equal(canContinueExport(ready), true);
  const verify = exportKeyReducer(ready, { type: "continue" });
  assert.equal(verify.step, "verify");
  const failed = exportKeyReducer({ ...verify, pending: true }, { type: "partner-failed" });
  assert.equal(failed.verifyFailed, true);
  assert.equal(failed.pending, false);
  const shown = exportKeyReducer(verify, { type: "verified" });
  assert.equal(shown.step, "ready");
  const copied = exportKeyReducer(shown, { type: "copied" });
  assert.equal(copied.copied, true);
  assert.equal(copied.revealed, false);
  const revealed = exportKeyReducer(copied, { type: "revealed" });
  assert.equal(revealed.revealed, true);
  assert.equal(exportKeyReducer(revealed, { type: "hide" }).revealed, false);
  const panelError = exportKeyReducer(shown, { type: "partner-failed" });
  assert.equal(panelError.partnerFailed, true);
  assert.equal(panelError.step, "ready");
});

test("device labels prefer the specific browser and platform", () => {
  assert.equal(deviceBrowser("Mozilla/5.0 Chrome/120.0 Edg/120.0"), "edge");
  assert.equal(deviceBrowser("Mozilla/5.0 Chrome/120.0 Safari/537"), "chrome");
  assert.equal(deviceBrowser("Mozilla/5.0 Safari/605"), "safari");
  assert.equal(devicePlatform("Macintosh; Intel Mac OS X 14_0"), "mac");
  assert.equal(devicePlatform("Linux x86_64"), "linux");
  assert.equal(supportedChains.length, 12);
  assert.equal(isSlippageOption("0.5"), true);
  assert.equal(isSlippageOption("3"), false);
  assert.equal(chainDotClass(0), "bg-primary");
  assert.equal(chainDotClass(6), "bg-primary");
});
