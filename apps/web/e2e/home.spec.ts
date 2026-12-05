import { openAppNav } from "./fixtures/navigation";
import { expect, test } from "./fixtures/test";

test.describe("home", () => {
  test("shows the empty dashboard and reaches another page from the menu", async ({ page }) => {
    await page.goto("/home");

    await expect(page).toHaveTitle("Beranda | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Beranda" })).toBeVisible();
    await expect(page.getByText("Selamat datang")).toBeVisible();
    await expect(page.getByText("Belum ada aset tercatat")).toBeVisible();
    await expect(page.getByText("Belum ada transaksi.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Beli Apple" })).toHaveAttribute(
      "href",
      "/stocks/aapl",
    );
    await expect(page.getByRole("button", { name: "Buka Pasar →" })).toHaveAttribute(
      "href",
      "/markets",
    );

    await page.getByRole("button", { name: "Notifikasi" }).click();
    await expect(page.getByText("Belum ada notifikasi di kategori ini.")).toBeVisible();

    await openAppNav(page);
    await page.getByRole("link", { name: "Portofolio", exact: true }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(page.getByRole("heading", { level: 1, name: "Portofolio" })).toBeVisible();
  });
});
