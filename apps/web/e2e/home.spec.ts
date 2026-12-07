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
    await page.getByRole("menuitem", { name: "Ringkasan aset" }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(page.getByRole("heading", { level: 1, name: "Portofolio" })).toBeVisible();
  });
});
