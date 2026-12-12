import { expect, test } from "./fixtures/test";

test.describe("withdraw", () => {
  test("keeps the bank withdrawal disabled", async ({ page }) => {
    await page.goto("/withdraw");
    const back = page.getByRole("button", { name: "Kembali ke Beranda", exact: true });
    await expect(back).toHaveAttribute("href", "/home");
    await expect(back.locator("svg")).toHaveCount(1);
    await expect(page).toHaveTitle("Withdraw | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Withdraw ke bank" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Withdraw belum tersedia" })).toBeVisible();
    await expect(
      page.getByText("Penarikan dana ke rekening bank belum tersedia di demo ini."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Tarik dana" })).toBeDisabled();
  });

  test("keeps legacy links on the regular withdrawal route", async ({ page }) => {
    await page.goto("/withdraw?demo=1");
    await expect(page.getByRole("heading", { name: "Withdraw ke bank" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Tarik dana" })).toBeDisabled();
  });
});
