import { expect, test } from "./fixtures/test";

test.describe("markets", () => {
  test("searches the catalog and pages through results", async ({ page }) => {
    await page.goto("/markets");
    const search = page.getByRole("search", { name: "Filter pasar" });
    const query = search.getByLabel("Cari saham");
    await query.fill("MELI");
    await query.press("Enter");

    await expect(page).toHaveURL(/\/markets\?q=MELI/);
    await expect(
      page.getByText("MercadoLibre", { exact: true }).filter({ visible: true }),
    ).toBeVisible();

    await page.goto("/markets?q=not-an-asset-of-1stocks");
    await expect(
      page.getByRole("heading", {
        name: "Tidak ada hasil untuk “not-an-asset-of-1stocks”",
      }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Tampilkan semua saham" }).click();
    await expect(page).toHaveURL(/\/markets$/);

    await expect(page.getByRole("button", { name: "Berikutnya →" })).toBeVisible();
    await page.getByRole("button", { name: "Berikutnya →" }).click();
    await expect(page.getByRole("button", { name: "2", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByText(/Menampilkan 9–\d+ dari \d+ saham/)).toBeVisible();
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
