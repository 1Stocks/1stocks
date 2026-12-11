import { expect, test } from "./fixtures/test";

test.describe("home", () => {
  test("shows the empty dashboard and reaches another page from the menu", async ({ page }) => {
    await page.goto("/home");

    await expect(page).toHaveTitle("Beranda | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Beranda" })).toBeVisible();
    await expect(page.getByText("Selamat datang")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Mulai dalam 2 langkah" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Deposit sekarang" })).toHaveAttribute(
      "href",
      "/deposit",
    );
    await expect(page.getByRole("button", { name: "Lihat semua →" })).toHaveAttribute(
      "href",
      "/markets",
    );

    await page.getByRole("button", { name: "Notifikasi" }).click();
    await expect(page.getByText("Belum ada notifikasi di kategori ini.")).toBeVisible();

    await page.getByRole("button", { name: "Aset" }).click();
    await page.getByRole("menuitem", { name: /Ringkasan aset/ }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(page.getByRole("heading", { level: 1, name: "Portofolio" })).toBeVisible();
  });
  test("loads the seven stock brand assets on the ticker", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/home");
    const ticker = page.getByRole("region", { name: "Ticker saham AS" });
    const links = ticker.getByRole("link");
    await expect(links).toHaveCount(7);
    await expect(ticker.locator(".animate-ticker-marquee")).toHaveCSS("animation-name", "none");
    const brands = [
      "apple.svg",
      "tsla.svg",
      "nvda.svg",
      "microsoft.svg",
      "googl.svg",
      "amzn.svg",
      "meta.svg",
    ];
    for (const [index, brand] of brands.entries()) {
      const logo = links.nth(index).locator("img");
      await expect(logo).toHaveAttribute("src", new RegExp(brand.replace(".", "\\.") + "$"));
      await expect
        .poll(() => logo.evaluate((image) => (image as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
    }
    await expect(links.first()).toHaveAttribute("href", "/stocks/aapl");
    await expect(links.nth(1)).toHaveAttribute("href", "/stocks/tsla");
    await expect(ticker.getByText("Segera hadir")).toHaveCount(0);
    await expect(ticker.locator('a[href="/stocks/aapl"]').last()).toBeHidden();
  });
});
