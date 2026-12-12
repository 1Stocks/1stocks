import { supportedStockPath } from "./constants";
import { expect, test } from "./fixtures/test";
import { viewEstimate } from "./fixtures/quotes";
import type { TradingProfile } from "../src/types/trading-profile.types";

test.skip(process.env.MOCK_TRADING !== "true", "Requires the mock ledger server");

test("books the selected issuer after review and settles the stock history", async ({ page }) => {
  await page.unroute("**/api/stocks/**/profile");
  await page.route("**/api/stocks/**/profile", async (route) => {
    const response = await route.fetch();
    const profile: TradingProfile = await response.json();
    // Exercise the existing market-open UI gate at any time of day. All ledger fields come from the API.
    await route.fulfill({ response, json: { ...profile, marketOpen: true } });
  });
  await page.goto("/deposit");
  await page.getByRole("button", { name: "Rp500.000", exact: true }).click();
  await page.getByRole("button", { name: "Lanjut ke pembayaran" }).click();
  await expect(page.getByText("Tampilan QRIS · pembayaran belum aktif")).toBeVisible();
  await page.getByRole("button", { name: "Konfirmasi deposit", exact: true }).click();
  await expect(page.getByText("IDRX berhasil masuk")).toBeVisible();
  await expect(page.locator("[data-deposit-success-animation]")).toBeVisible();
  await expect(page.locator("[data-deposit-success-amount]")).toHaveText("500.000 IDRX");
  await page.goto(supportedStockPath);
  await page.getByRole("textbox", { name: "Jumlah" }).fill("1000000");
  await viewEstimate(page);

  const compare = page.getByRole("heading", { level: 1, name: "Bandingkan token Apple" });
  await expect(compare).toBeVisible();
  await expect(page.getByText("Rekomendasi untuk nominal ini")).toBeVisible();
  await expect(page.getByText("AAPLB", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("radio", { name: "Pilih AAPLx" })).toBeVisible();
  const ondo = page.getByRole("radio", { name: "Pilih AAPLon" });
  const alternate = (await ondo.getAttribute("aria-checked")) === "true" ? "AAPLx" : "AAPLon";
  await page.getByRole("radio", { name: `Pilih ${alternate}` }).click();
  await page.getByRole("button", { name: "Tinjau estimasi" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Tinjau estimasi Apple" }),
  ).toBeVisible();
  await expect(page.getByText(alternate, { exact: true })).toBeVisible();
  await page.route(
    "**/api/mock/orders",
    (route) => route.fulfill({ status: 409, json: { code: "QUOTE_EXPIRED" } }),
    { times: 1 },
  );
  const confirm = page.getByRole("button", { name: "Beli dengan saldo ledger demo" });
  await confirm.click();
  await expect(page.getByText(/Kuotasi diperbarui/)).toBeVisible();
  await expect(page.getByText(alternate, { exact: true })).toBeVisible();
  expect((await (await page.request.get("/api/mock/portfolio")).json()).balanceIdr).toBe(6_389_000);
  await confirm.click();
  await expect(page.getByRole("heading", { level: 1, name: "Order demo tercatat" })).toBeVisible();
  await page.getByRole("button", { name: "Kembali ke Apple" }).first().click();
  await page.getByRole("tab", { name: /Riwayat transaksi/ }).click();
  const history = page.getByRole("tabpanel", { name: /Riwayat transaksi/ });
  await expect(page.getByText("Rp5.389.000", { exact: true })).toBeVisible();
  const transaction = history.getByRole("button", { name: `Detail ${alternate}` });
  await expect(transaction).toBeVisible();
  await expect(history.getByText("Sedang diproses", { exact: true })).toHaveCount(0);
  await transaction.click();
  const receipt = page.getByRole("dialog", { name: alternate, exact: true });
  await expect(receipt.getByText("Berhasil", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(receipt).toBeHidden();
  await page.getByRole("tab", { name: /Kepemilikan|Saham yang dimiliki/ }).click();
  await expect(page.getByRole("button", { name: `Detail ${alternate}` })).toBeVisible();

  const profileResponse = await page.request.get("/api/stocks/AAPL/profile");
  expect(profileResponse.ok()).toBe(true);
  const profile: TradingProfile = await profileResponse.json();
  expect(profile.balanceIdr).toBe(5_389_000);
  expect(profile.holdings).toEqual([expect.objectContaining({ token: alternate })]);
  expect(profile.history[0]).toMatchObject({ status: "filled", totalIdr: 1_000_000 });

  await page.goto("/stocks/aapl?side=sell");
  await page.getByRole("textbox", { name: "Jumlah", exact: true }).fill("0,05");
  await page.getByRole("button", { name: "Jual Apple", exact: true }).click();
  await expect(compare).toBeVisible();
  await page.getByRole("button", { name: "Tinjau estimasi" }).click();
  await page.getByRole("button", { name: "Jual dengan saldo ledger demo" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Order demo tercatat" })).toBeVisible();

  const afterSaleResponse = await page.request.get("/api/mock/portfolio");
  expect(afterSaleResponse.ok()).toBe(true);
  const afterSale = await afterSaleResponse.json();
  expect(afterSale.balanceIdr).toBeGreaterThan(5_389_000);
  expect(Number(afterSale.holdings[0].shares)).toBeLessThan(Number(profile.holdingsShares));
  expect(afterSale.history[0]).toMatchObject({
    type: "sell",
    lots: expect.objectContaining({ [alternate]: expect.any(Number) }),
  });

  await page.goto("/portfolio");
  await expect(page.getByText("Kepemilikan saham simulasi")).toBeVisible();
  await expect(page.getByText(alternate, { exact: false }).first()).toBeVisible();
  await page.goto("/history?jenis=deposit");
  await expect(page.getByText("Rp500.000", { exact: false }).first()).toBeVisible();
  await page.goto("/history?jenis=beli");
  await expect(page.getByText(alternate, { exact: false }).first()).toBeVisible();
  await page.goto("/history?jenis=jual");
  await expect(page.getByRole("button", { name: new RegExp(`Jual ${alternate}`) })).toBeVisible();
});

test("quotes all three issuers in the mock API and replays an AAPLB order once", async ({
  request,
}) => {
  const response = await request.get("/api/mock/quotes?amountIdrx=1000000");
  expect(response.ok()).toBe(true);
  const { offers, scoring } = await response.json();
  expect(offers.map((offer: { token: string }) => offer.token)).toEqual([
    "AAPLx",
    "AAPLon",
    "AAPLB",
  ]);
  expect(["AAPLx", "AAPLon", "AAPLB"]).toContain(scoring.winner);
  const data = { quoteId: offers[2].quoteId, side: "buy" };
  const order = await request.post("/api/mock/orders", { data });
  expect(order.ok()).toBe(true);
  const retry = await request.post("/api/mock/orders", { data });
  expect(retry.ok()).toBe(true);
  expect((await retry.json()).id).toBe((await order.json()).id);
  const portfolio = await request.get("/api/mock/portfolio");
  expect(portfolio.ok()).toBe(true);
  expect(await portfolio.json()).toMatchObject({
    balanceIdr: 4_889_000,
    holdings: [{ token: "AAPLB" }],
    history: [{ type: "buy", token: "AAPLB" }],
  });
});

test("credits a Rp50 million demo deposit and quotes trading above the old limits", async ({
  request,
}) => {
  const headers = { "sec-fetch-site": "same-origin" };
  const draft = await request.post("/api/mock/deposits", {
    headers,
    data: { action: "create", amountIdr: 50_000_000, method: "va", bank: "BCA" },
  });
  expect(draft.ok()).toBe(true);
  const { ticket } = await draft.json();
  const settlement = await request.post("/api/mock/deposits", {
    headers,
    data: { action: "confirm", ticket },
  });
  expect(settlement.ok()).toBe(true);
  const buy = await request.get("/api/quotes/AAPL?amountIdrx=50000000");
  expect(buy.ok()).toBe(true);
  const { input, quotes } = await buy.json();
  expect(input.amountAtomic).toBe("5000000000");
  const apple = quotes.find((quote: { token: string }) => quote.token === "AAPLx");
  expect(apple?.status).toBe("quoted");
  const purchase = await request.post("/api/mock/orders", {
    data: { quoteId: apple.quoteId, side: "buy" },
  });
  expect(purchase.ok()).toBe(true);
  const sell = await request.get("/api/quotes/AAPL?side=sell&amountShares=3");
  expect(sell.ok()).toBe(true);
  const sale = (await sell.json()).quotes.find(
    (quote: { token: string }) => quote.token === "AAPLx",
  );
  expect(Number(sale.output.amountAtomic)).toBeGreaterThan(1_000_000_000);
});

test("shows bank instructions for the selected virtual account without requesting a payment", async ({
  page,
}) => {
  await page.goto("/deposit");
  await page.getByRole("button", { name: "Rp1.000.000", exact: true }).click();
  await page.getByRole("button", { name: "Mandiri", exact: true }).click();
  await page.getByRole("button", { name: "Lanjut ke pembayaran" }).click();
  await expect(page).toHaveURL(/\/deposit\/instructions$/);
  await expect(page.getByText("Mandiri · Virtual account")).toBeVisible();
  await expect(page.getByText("Tampilan pembayaran bank · kode referensi")).toBeVisible();
});
