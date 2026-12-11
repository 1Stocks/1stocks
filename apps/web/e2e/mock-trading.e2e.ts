import { supportedStockPath } from "./constants";
import { expect, test } from "./fixtures/test";
import { viewEstimate } from "./fixtures/quotes";
import type { TradingProfile } from "../src/types/trading-profile.types";

test("books the selected issuer after review and settles the stock history", async ({ page }) => {
  await page.unroute("**/api/stocks/**/profile");
  await page.route("**/api/stocks/**/profile", async (route) => {
    const response = await route.fetch();
    const profile: TradingProfile = await response.json();
    // Exercise the existing market-open UI gate at any time of day. All ledger fields come from the API.
    await route.fulfill({ response, json: { ...profile, marketOpen: true } });
  });
  const reset = await page.request.post("/api/mock/reset");
  expect(reset.ok()).toBe(true);
  await page.goto(supportedStockPath);
  await page.getByRole("textbox", { name: "Jumlah" }).fill("1000000");
  await viewEstimate(page);

  const compare = page.getByRole("heading", { level: 1, name: "Bandingkan token Apple" });
  const accept = page.getByRole("button", { name: "Lanjut dengan harga baru" });
  await expect(compare.or(accept)).toBeVisible();
  if (await accept.isVisible()) await accept.click();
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
  await page.getByRole("button", { name: "Selesaikan pratinjau" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Pratinjau beli Apple selesai" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Kembali ke Apple" }).click();
  await expect(page.getByRole("cell", { name: "Diproses", exact: true })).toBeVisible();
  await expect(page.getByText("Rp4.889.000", { exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Berhasil", exact: true })).toBeVisible();
  await page.getByRole("tab", { name: /Kepemilikan|Saham yang dimiliki/ }).click();
  await expect(page.getByRole("cell", { name: alternate, exact: true })).toBeVisible();

  const profileResponse = await page.request.get("/api/stocks/AAPL/profile");
  expect(profileResponse.ok()).toBe(true);
  const profile: TradingProfile = await profileResponse.json();
  expect(profile.balanceIdr).toBe(4_889_000);
  expect(profile.holdings).toEqual([expect.objectContaining({ token: alternate })]);
  expect(profile.history[0]).toMatchObject({ status: "filled", totalIdr: 1_000_000 });
});

test("quotes all three issuers in the mock API and replays an AAPLB order once", async ({
  request,
}) => {
  expect((await request.post("/api/mock/reset")).ok()).toBe(true);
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
