import { expect, test } from "./fixtures/test";

test.describe("history", () => {
  test("filters the empty transaction lists", async ({ page }) => {
    await page.goto("/history?jenis=beli");
    await expect(page).toHaveTitle("Riwayat | 1Stocks");
    await expect(
      page.getByRole("heading", { level: 2, name: "Belum ada transaksi beli" }),
    ).toBeVisible();
    await expect(
      page.getByText("Pratinjau estimasi tidak tercatat sebagai transaksi."),
    ).toBeVisible();

    await page
      .getByRole("navigation", { name: "Filter riwayat" })
      .getByRole("button", { name: "Jual" })
      .click();
    await expect(page).toHaveURL(/jenis=jual/);
    await expect(
      page.getByRole("heading", { level: 2, name: "Belum ada transaksi jual" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Dividen" }).click();
    await expect(
      page.getByRole("heading", { level: 2, name: "Belum ada transaksi dividen" }),
    ).toBeVisible();
  });
});
