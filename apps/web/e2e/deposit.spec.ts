import { expect, test } from "./fixtures/test";

test.describe("deposit", () => {
  test("keeps payment disabled", async ({ page }) => {
    await page.goto("/deposit");
    await expect(page).toHaveTitle("Deposit Rupiah | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Deposit Rupiah" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Deposit belum tersedia" })).toBeVisible();
    await expect(
      page.getByText("Pengisian saldo dengan virtual account dan QRIS belum tersedia di demo ini."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Lanjut bayar" })).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Coba pratinjau Apple tanpa saldo →" }),
    ).toHaveAttribute("href", "/stocks/aapl");
  });
});
