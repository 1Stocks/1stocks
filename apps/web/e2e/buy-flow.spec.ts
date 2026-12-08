import { supportedStockPath } from "./constants";
import { chooseHundredThousand, mockQuotes, quoteFixture, viewEstimate } from "./fixtures/quotes";
import { expect, test } from "./fixtures/test";

test.describe("buy flow", () => {
  test("shows a provider error when quotes are not configured", async ({ page }) => {
    await page.goto(supportedStockPath);
    await chooseHundredThousand(page);
    await viewEstimate(page);
    await expect(
      page.getByRole("alert").filter({ hasText: "Layanan estimasi LI.FI belum terhubung." }),
    ).toBeVisible();
  });

  test("shows an unavailable offer when the fixture has no route", async ({ page }) => {
    await mockQuotes(page, (amount) => quoteFixture(amount, { noRoute: true }));
    await page.goto(supportedStockPath);
    await chooseHundredThousand(page);
    await viewEstimate(page);

    await expect(
      page.getByText("Penawaran belum tersedia").filter({ visible: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Lihat perbandingan penerbit" }).click();
    await expect(
      page
        .getByText("LI.FI belum menemukan rute untuk nominal ini. Coba nominal lain.")
        .filter({ visible: true }),
    ).toHaveCount(2);
    await expect(
      page
        .getByText("Penerbit membatasi akses AAPLB untuk pengguna Indonesia.")
        .filter({ visible: true }),
    ).toBeVisible();
  });

  test("shows an expired estimate from a fixture quote", async ({ page }) => {
    await mockQuotes(page, (amount) => quoteFixture(amount, { expired: true }));
    await page.goto(supportedStockPath);
    await chooseHundredThousand(page);
    await viewEstimate(page);
    await expect(page.getByText("Perbandingan kedaluwarsa")).toBeVisible();
    await expect(
      page.getByText("Perbarui estimasi untuk mengevaluasi penerbit lagi."),
    ).toBeVisible();
  });

  test("compares issuers, reviews a quote, and finishes the preview", async ({ page }) => {
    await mockQuotes(page);
    await page.goto(supportedStockPath);
    await chooseHundredThousand(page);
    await viewEstimate(page);

    await expect(page.getByText("Rekomendasi untuk nominal ini")).toBeVisible();
    await page.getByRole("button", { name: "Lihat perbandingan penerbit" }).click();

    await expect(
      page.getByRole("heading", { level: 1, name: "Bandingkan token Apple" }),
    ).toBeVisible();
    await expect(
      page.getByText("Rp100.000", { exact: true }).filter({ visible: true }),
    ).toBeVisible();
    await expect(
      page
        .getByText(/Berlaku hingga/)
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    await expect(page.getByText("Estimasi lintas jaringan")).toBeVisible();
    await expect(page.getByText("AAPLx · Solana")).toBeVisible();
    await expect(page.getByText("Kuotasi belum tersedia")).toBeVisible();
    await expect(page.getByText("AAPLon · Ethereum")).toBeVisible();

    await page.getByRole("radio", { name: "Pilih AAPLon" }).click();
    await page.getByRole("radio", { name: "Pilih AAPLx" }).click();
    await page.getByRole("button", { name: "Tinjau estimasi" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Tinjau estimasi Apple" }),
    ).toBeVisible();
    await expect(
      page.getByText("Pembelian devnet belum dikonfigurasi.", { exact: false }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Setujui pembelian token uji" })).toHaveCount(0);
    await expect(page.getByText("Biaya LI.FI")).toBeVisible();
    await expect(page.getByText("AAPLx", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Selesaikan pratinjau" }).click();

    await expect(page.getByRole("heading", { level: 1, name: "Pratinjau selesai" })).toBeVisible();
    await expect(page.getByText("Tidak ada transaksi yang dikirim ke Solana.")).toBeVisible();
    await page.getByRole("button", { name: "Kembali ke Beranda" }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test("quote endpoint stays unconfigured without a provider address", async ({ request }) => {
    const response = await request.get("/api/quotes/AAPL?amountIdrx=100000");
    expect(response.status()).toBe(503);
    expect(await response.json()).toEqual({ code: "QUOTE_NOT_CONFIGURED" });
  });
});
