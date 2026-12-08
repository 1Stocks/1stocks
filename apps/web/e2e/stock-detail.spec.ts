import { supportedStockPath } from "./constants";
import { expect, test } from "./fixtures/test";

test.describe("stock detail", () => {
  test("shows the rupiah preview for the supported stock", async ({ page }) => {
    await page.goto(supportedStockPath);

    await expect(page).toHaveTitle("Apple (AAPL) | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Apple Inc." })).toBeVisible();
    await expect(page.getByLabel("Jumlah (rupiah)")).toBeVisible();
    await expect(page.getByRole("button", { name: "Lihat estimasi" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Pasar", exact: true })).toHaveAttribute(
      "href",
      "/markets",
    );
    await expect(page.getByText("Jual Apple · Belum tersedia")).toBeVisible();
  });

  test("validates the rupiah amount before requesting a quote", async ({ page }) => {
    let quoteCalls = 0;
    await page.route("**/api/quotes/**", (route) => {
      quoteCalls += 1;
      return route.abort();
    });
    await page.goto(supportedStockPath);

    const amount = page.getByLabel("Jumlah (rupiah)");
    await amount.click();
    await amount.pressSequentially("0");
    await expect(
      page.getByText("Masukkan nominal rupiah bulat mulai Rp1, hingga 12 digit."),
    ).toBeVisible();

    await amount.fill("");
    await page.getByRole("button", { name: "Lihat estimasi" }).click();
    await expect(
      page.getByText("Masukkan nominal rupiah bulat mulai Rp1, hingga 12 digit."),
    ).toBeVisible();
    expect(quoteCalls).toBe(0);
  });

  test("quote endpoint rejects an invalid amount", async ({ request }) => {
    const response = await request.get("/api/quotes/AAPL?amountIdrx=0");
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ code: "INVALID_AMOUNT" });
  });

  test("shows the not-found screen for an unknown symbol", async ({ page }) => {
    await page.goto("/stocks/zzzz");
    await expect(page.getByText("This page could not be found")).toBeVisible();
  });
});
