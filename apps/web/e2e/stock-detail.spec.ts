import { supportedStockPath } from "./constants";
import { setFixtureSession, waitForFixture } from "./fixtures/session";
import { tradingProfileFixture } from "./fixtures/trading-profile";
import { expect, test } from "./fixtures/test";

test.describe("stock detail", () => {
  test("shows the trade panel for the supported stock", async ({ page }) => {
    await page.goto(supportedStockPath);

    await expect(page).toHaveTitle("Apple (AAPL) | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Apple Inc." })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Jumlah" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Beli Apple" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Jual", exact: true })).toBeVisible();
    await expect(page.getByText("Masukkan jumlah untuk melihat perkiraan.")).toBeVisible();
    const detailTabs = page.getByRole("tablist", { name: "Detail saham" });
    await expect(detailTabs.getByRole("tab", { name: "Ringkasan" })).toBeVisible();
    await detailTabs.getByRole("tab", { name: /Riwayat transaksi/ }).click();
    await expect(page.getByRole("tabpanel", { name: /Riwayat transaksi/ })).toContainText(
      "Belum ada trade",
    );
    await detailTabs.getByRole("tab", { name: /Kepemilikan/ }).click();
    await expect(page.getByRole("tabpanel", { name: /Kepemilikan/ })).toContainText(
      "Belum ada kepemilikan",
    );
  });

  test("does not request a quote until the amount is valid", async ({ page }) => {
    let quoteCalls = 0;
    await page.route("**/api/quotes/**", () => {
      quoteCalls += 1;
    });
    await page.goto(supportedStockPath);

    await page.getByRole("textbox", { name: "Jumlah" }).fill("0");
    await page.getByRole("button", { name: "Beli Apple" }).click({ force: true });
    await expect(page.getByText("Masukkan jumlah untuk melihat perkiraan.")).toBeVisible();
    expect(quoteCalls).toBe(0);
  });

  test("shows the quick deposit path when the balance is short", async ({ page }) => {
    await page.route("**/api/stocks/**/profile", async (route) => {
      const symbol = new URL(route.request().url()).pathname.split("/").at(-2) ?? "";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(tradingProfileFixture(symbol, { balanceIdr: 100_000 })),
      });
    });
    await page.goto(supportedStockPath);
    await page.getByRole("textbox", { name: "Jumlah" }).fill("500000");
    await expect(page.getByText("Balance Rupiah kurang Rp400.000.")).toBeVisible();
    await page.getByRole("button", { name: "Deposit Rp400.000" }).click();
    await expect(page.getByRole("dialog", { name: "Deposit Cepat" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Buka halaman penuh Deposit" })).toHaveAttribute(
      "href",
      "/deposit",
    );
  });

  test("keeps trading closed when the profile says the market is closed or the account is restricted", async ({
    page,
  }) => {
    await page.route("**/api/stocks/**/profile", async (route) => {
      const symbol = new URL(route.request().url()).pathname.split("/").at(-2) ?? "";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(
          tradingProfileFixture(symbol, { marketOpen: false, accountRestricted: true }),
        ),
      });
    });
    await page.goto(supportedStockPath);
    await expect(page.getByText("Akun dibatasi")).toBeVisible();
    await expect(page.getByText("Bursa AS tutup · Tetap bisa transaksi 24/7")).toBeVisible();
    await expect(page.getByText("Pembelian tidak tersedia")).toBeVisible();
    await page.getByRole("button", { name: "Ke tab Jual" }).click();
    await expect(page.getByRole("textbox", { name: "Jumlah" })).toBeVisible();
  });

  test("buys a non-Apple stock with the selected demo issuer and retains the holding", async ({
    page,
  }) => {
    let liveQuoteCalls = 0;
    await page.route("**/api/quotes/**", (route) => {
      liveQuoteCalls++;
      return route.abort();
    });
    await page.goto("/stocks/tsla");
    await expect(page.getByText("Simulasi · tanpa dana nyata")).toBeVisible();
    await expect(page.getByRole("button", { name: "Area", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Rp1.000.000", exact: true }).click();
    await page.getByRole("button", { name: "Tinjau estimasi", exact: true }).click();
    await page.getByRole("button", { name: "TSLAx", exact: true }).click();
    await page.getByRole("button", { name: "Tinjau estimasi", exact: true }).click();
    await expect(page.getByText("TSLAx · xStocks (Kraken)")).toBeVisible();
    await page.getByRole("button", { name: "Konfirmasi beli", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Pembelian berhasil" })).toBeVisible();
    await page.getByRole("button", { name: "Lihat portofolio" }).click();
    await expect(page).toHaveURL(/\/portfolio\?demo=1$/);
    await expect(page.getByRole("cell", { name: "TSLAx", exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("cell", { name: "TSLAx", exact: true })).toBeVisible();

    await page.goto("/earn");
    await expect(page.getByText("2,29% APY", { exact: true }).first()).toBeVisible();
    await page.getByRole("spinbutton", { name: "Jumlah saham" }).fill("0.01");
    await page.getByRole("button", { name: "Tinjau estimasi", exact: true }).click();
    const earnReview = page.getByRole("dialog", { name: "Konfirmasi simpan" });
    await expect(earnReview.getByText("0,01 TSLA")).toBeVisible();
    await earnReview.getByRole("checkbox", { name: /saya memahami risiko/i }).click();
    await earnReview.getByRole("button", { name: "Konfirmasi", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Berhasil disimpan" })).toBeVisible();
    await page.reload();
    await expect(page.getByText("Posisi Earn", { exact: true })).toBeVisible();
    expect(liveQuoteCalls).toBe(0);
  });

  test("quote endpoint rejects an invalid amount and an invalid sell amount", async ({
    request,
  }) => {
    const buy = await request.get("/api/quotes/AAPL?amountIdrx=0");
    expect(buy.status()).toBe(400);
    expect(await buy.json()).toEqual({ code: "INVALID_AMOUNT" });

    const sell = await request.get("/api/quotes/AAPL?side=sell&amountShares=0");
    expect(sell.status()).toBe(400);
    expect(await sell.json()).toEqual({ code: "INVALID_AMOUNT" });
  });

  test("shows the not-found screen for an unknown symbol", async ({ page }) => {
    await page.goto("/stocks/zzzz");
    await expect(page.getByText("This page could not be found")).toBeVisible();
  });

  test("shows summary prices in the selected display currency", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto(supportedStockPath);
    await waitForFixture(page, "signed-in");
    const summary = page.getByRole("tabpanel", { name: "Ringkasan" });
    await expect(summary).toContainText("Rp5.857.470");
    await expect(summary).toContainText("Rp5.804.523");
    await expect(summary.getByText("US$351,80")).toHaveCount(0);
    await expect(summary).toContainText("Rp16.650 / USD");

    await page.goto("/settings/appearance");
    await waitForFixture(page, "signed-in");
    await page.getByRole("radio", { name: "USD" }).click({ force: true });
    await page.goto(supportedStockPath);
    await waitForFixture(page, "signed-in");
    const dollars = page.getByRole("tabpanel", { name: "Ringkasan" });
    await expect(dollars).toContainText("US$351,80");
    await expect(dollars).toContainText("US$348,62");
    await expect(dollars.getByText("Rp5.857.470")).toHaveCount(0);
    await expect(dollars).toContainText("Rp16.650 / USD");
  });
});
