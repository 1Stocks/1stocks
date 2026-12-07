import { expect, test } from "./fixtures/test";

test.describe("markets", () => {
  test("searches the catalog and loads more results on scroll", async ({ page }) => {
    await page.goto("/markets?q=MELI");

    await expect(
      page.getByText("MercadoLibre", { exact: true }).filter({ visible: true }),
    ).toBeVisible();

    await page.goto("/markets?q=not-an-asset-of-1stocks");
    await expect(
      page.getByRole("heading", {
        name: "Saham tidak ditemukan",
      }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Reset pencarian" }).click();
    await expect(page).toHaveURL(/\/markets$/);

    const loaded = page.getByText("Menampilkan seluruh saham · Semua data termuat");
    const loading = page.getByText("Memuat saham lainnya...");
    await expect(loaded.or(loading)).toBeVisible();
    if (await loading.isVisible()) {
      const entryCount = async () => {
        const rows = await page.getByRole("row").count();
        return rows > 0 ? rows : page.getByRole("listitem").count();
      };
      const before = await entryCount();
      await loading.scrollIntoViewIfNeeded();
      await expect.poll(entryCount).toBeGreaterThan(before);
    }
  });

  test("opens issuer details for a listed asset and a preview asset", async ({ page }) => {
    await page.goto("/markets/us58733r1023");
    await expect(
      page.getByRole("heading", { level: 1, name: "MercadoLibre (MELI)" }),
    ).toBeVisible();
    await expect(page.getByText("Katalog resmi.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Buka pratinjau Apple →" })).toHaveCount(0);
    await page.getByRole("button", { name: "← Pasar" }).click();
    await expect(page).toHaveURL(/\/markets$/);

    await page.goto("/markets/us0378331005");
    await expect(page.getByRole("button", { name: "Buka pratinjau Apple →" })).toHaveAttribute(
      "href",
      "/stocks/aapl",
    );
  });

  test("shows the not-found screen for an unknown catalog id", async ({ page }) => {
    await page.goto("/markets/not-an-asset");
    await expect(page.getByText("This page could not be found")).toBeVisible();
  });
});
