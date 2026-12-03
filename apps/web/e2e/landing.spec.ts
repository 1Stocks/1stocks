import { expect, test } from "./fixtures/test";

test.describe("landing", () => {
  test("serves the Indonesian preview with the sample calculator", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    await expect(page).toHaveTitle("1Stocks | Beli token saham pakai rupiah");
    await expect(page.getByRole("heading", { level: 1, name: /Investasi saham AS/ })).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();
    const hero = page.getByRole("region", { name: /Investasi saham AS/ });
    await expect(hero.getByRole("button", { name: "Lihat estimasi Apple" })).toHaveAttribute(
      "href",
      "/stocks/aapl",
    );
    await expect(page.getByRole("button", { name: "Coba demo" })).toHaveAttribute("href", "/home");

    const nav = page.getByRole("navigation", { name: "Navigasi utama" });
    await expect(nav.getByRole("link", { name: "Cara kerja" })).toHaveAttribute(
      "href",
      "#cara-kerja",
    );
    await expect(nav.getByRole("link", { name: "Disclaimer" })).toHaveAttribute(
      "href",
      "#disclaimer",
    );
    await expect(page.locator('img[src="/landing/brand-mark.svg"]')).toBeVisible();
    await expect(page.locator('img[src="/landing/apple-sparkline.svg"]')).toBeVisible();
    await expect(page.getByText("Harga simulasi")).toBeVisible();

    const comparison = page.getByRole("region", { name: "Perbandingan simulasi token Apple" });
    await expect(comparison.getByText("AAPLB", { exact: true })).toBeVisible();
    await expect(comparison.getByText("Tidak tersedia")).toBeVisible();
    await expect(page.getByText("AAPLB · Terbaik")).toHaveCount(0);
    await expect(page.getByText("Deposit Rupiah via VA")).toHaveCount(0);
    await expect(page.getByText("Lihat harga live")).toHaveCount(0);
  });

  test("rejects a sample amount outside the allowed range", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Lihat estimasi", exact: true }).click();

    const calculator = page.locator("#estimate");
    await calculator.getByLabel("Nominal rupiah").fill("100");

    await expect(
      calculator.getByText("Masukkan nominal antara Rp10.000 dan Rp100.000.000."),
    ).toBeVisible();
    await expect(calculator.getByRole("button", { name: "Tinjau estimasi" })).toBeDisabled();
  });

  test("completes the local sample estimate without a quote provider", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Lihat estimasi", exact: true }).click();

    const calculator = page.locator("#estimate");
    await expect(calculator.getByText("Belum ada pratinjau.")).toBeVisible();
    await calculator.getByRole("button", { name: "Rp100.000" }).click();
    await calculator.getByRole("button", { name: "Tinjau estimasi" }).click();
    await expect(calculator.getByRole("heading", { name: "Tinjau estimasi Apple" })).toBeVisible();
    await calculator.getByRole("button", { name: "Selesaikan pratinjau" }).click();
    await expect(calculator.getByText("Pratinjau selesai")).toBeVisible();
    await expect(
      calculator.getByText("Pratinjau ini tidak menarik rupiah atau mengirim token."),
    ).toBeVisible();
  });
});
