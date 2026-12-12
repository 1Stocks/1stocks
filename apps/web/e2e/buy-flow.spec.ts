import { supportedStockPath } from "./constants";
import {
  chooseHundredThousand,
  mockQuotes,
  quoteFixture,
  sellQuoteFixture,
  viewEstimate,
} from "./fixtures/quotes";
import { expect, test } from "./fixtures/test";
import { tradingProfileFixture } from "./fixtures/trading-profile";

test.describe("buy flow", () => {
  test("shows a provider error when quotes are not configured", async ({ page }) => {
    await page.goto(supportedStockPath);
    await chooseHundredThousand(page);
    await viewEstimate(page);
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "Layanan kuotasi untuk order ini belum dikonfigurasi." }),
    ).toBeVisible();
  });

  test("shows an unavailable offer when the fixture has no route", async ({ page }) => {
    await mockQuotes(page, (amount) => quoteFixture(amount, { noRoute: true }));
    await page.goto(supportedStockPath);
    await chooseHundredThousand(page);
    await viewEstimate(page);

    await expect(page.getByText("Penawaran belum tersedia", { exact: true })).toBeVisible();
    await expect(
      page
        .getByText("Kuotasi belum tersedia untuk nominal ini. Coba nominal lain.")
        .filter({ visible: true }),
    ).toHaveCount(2);
    await expect(
      page
        .getByText("Penerbit membatasi akses AAPLB untuk pengguna Indonesia.")
        .filter({ visible: true }),
    ).toBeVisible();
    await expect(page.getByText("Prospektus AAPLB", { exact: true })).toHaveAttribute(
      "href",
      "https://www.adgm.com/globalassets/market-disclosure/content/prospectus/btech-holdings-prospectus---28-july---apple-bstocks_07_28_2026_11-44-18.pdf",
    );
    await expect(page.getByText(/Sertifikat atas saham Apple di BNB Chain/)).toBeVisible();
    await expect(page.getByText(/BTech menginvestasikan kembali dividen bersih/)).toBeVisible();
    await expect(page.getByText(/Penawaran perdana hanya di ADGM/)).toBeVisible();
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
    await expect(page.getByText("Biaya LI.FI")).toBeHidden();
    await page.getByRole("button", { name: "Detail Tambahan" }).click();
    await expect(page.getByText("Biaya LI.FI")).toBeVisible();
    await expect(page.getByText("AAPLx", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Selesaikan pratinjau" }).click();

    await expect(
      page.getByRole("heading", { level: 1, name: "Pratinjau beli Apple selesai" }),
    ).toBeVisible();
    await expect(page.getByText("Tidak ada transaksi yang dikirim ke Solana.")).toBeVisible();
    await page.getByRole("button", { name: "Kembali ke Beranda" }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test("compares the updated sell quote directly and finishes the preview", async ({ page }) => {
    await mockQuotes(page, undefined, (shares) => {
      const fixture = sellQuoteFixture(shares);
      const quote = fixture.quotes[0];
      if (quote?.status === "quoted") quote.idrxPerToken = "5790694.00";
      return fixture;
    });
    await page.goto(supportedStockPath);
    await page.getByRole("button", { name: "Jual", exact: true }).click();
    await page.getByRole("textbox", { name: "Jumlah" }).fill("0,02812");
    await page.getByRole("button", { name: "Jual Apple" }).click();

    await expect(
      page.getByRole("heading", { level: 1, name: "Bandingkan token Apple" }),
    ).toBeVisible();
    await expect(page.getByText("Rp5.790.694", { exact: true })).toBeVisible();
    await expect(page.getByText("Analisis AI penerbit", { exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Tinjau estimasi" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Tinjau estimasi Apple" }),
    ).toBeVisible();
    await expect(
      page.getByText("Pembelian devnet belum dikonfigurasi.", { exact: false }),
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Beli di Solana Devnet" })).toHaveCount(0);
    await page.getByRole("button", { name: "Selesaikan pratinjau" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Pratinjau jual Apple selesai" }),
    ).toBeVisible();
    await expect(page.getByText("Tidak ada transaksi yang dikirim ke Solana.")).toBeVisible();
  });

  test("blocks a sell that exceeds holdings and a buy below the minimum", async ({ page }) => {
    let quoteCalls = 0;
    await page.route("**/api/quotes/**", () => {
      quoteCalls += 1;
    });
    await page.goto(supportedStockPath);

    await page.getByRole("textbox", { name: "Jumlah" }).fill("1000");
    await expect(page.getByText("Minimum order Rp50.000.")).toBeVisible();

    await page.getByRole("button", { name: "Jual", exact: true }).click();
    await page.getByRole("textbox", { name: "Jumlah" }).fill("1");
    await expect(page.getByText(/melebihi saham yang kamu miliki/)).toBeVisible();
    expect(quoteCalls).toBe(0);
  });

  test("caps Devnet sell Max at one issuer and lets the user correct a small sale", async ({
    page,
  }) => {
    await page.route("**/api/stocks/AAPL/profile", (route) =>
      route.fulfill({
        json: tradingProfileFixture("AAPL", {
          mockDevnet: true,
          holdingsShares: "0.02425724",
          maxSellShares: "0.00809108",
        }),
      }),
    );
    await page.route("**/api/quotes/**", (route) =>
      route.fulfill({ status: 400, json: { code: "SELL_TOO_SMALL" } }),
    );
    await page.goto(supportedStockPath);
    await page.getByRole("button", { name: "Jual", exact: true }).click();
    const amount = page.getByRole("textbox", { name: "Jumlah" });
    const sell = page.getByRole("button", { name: "Jual Apple" });
    await amount.fill("0,02425724");
    await expect(sell).toBeDisabled();
    await expect(
      page.getByText(/melebihi saham yang bisa dijual dari satu penerbit/),
    ).toBeVisible();
    await amount.fill("0,0001");
    await sell.click();
    const tooSmall = page.getByText(/Nominal jual terlalu kecil/);
    await expect(tooSmall).toBeVisible();
    await expect(amount).toBeEditable();
    await page.getByRole("button", { name: "Maks", exact: true }).click();
    await expect(tooSmall).toBeHidden();
    await expect(amount).toHaveValue("0,00809108");
    await expect(sell).toBeEnabled();
  });

  test("opens the buy comparison directly with the updated price", async ({ page }) => {
    await mockQuotes(page, (amount) => {
      const fixture = quoteFixture(amount);
      const quote = fixture.quotes[0];
      if (quote?.status === "quoted") quote.idrxPerToken = "5924246.00";
      return fixture;
    });
    await page.goto(supportedStockPath);
    await chooseHundredThousand(page);
    await viewEstimate(page);
    await expect(
      page.getByRole("heading", { level: 1, name: "Bandingkan token Apple" }),
    ).toBeVisible();
    await expect(page.getByText("Rp5.924.246", { exact: true })).toBeVisible();
  });

  test("quote endpoint stays unconfigured without a provider address", async ({ request }) => {
    const response = await request.get("/api/quotes/AAPL?amountIdrx=100000");
    expect(response.status()).toBe(503);
    expect(await response.json()).toEqual({ code: "QUOTE_NOT_CONFIGURED" });
  });
});
