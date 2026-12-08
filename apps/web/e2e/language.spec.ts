import { expect, test } from "./fixtures/test";

test.describe("language", () => {
  test("stores the locale in a cookie and refreshes the copy", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "id");

    await page.getByRole("combobox").click();
    await page.getByRole("option", { name: "English" }).click();
    await expect(page).toHaveTitle("1Stocks | Buy stock tokens with rupiah");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const cookies = await page.context().cookies();
    expect(cookies).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: "NEXT_LOCALE", value: "en" })]),
    );

    await page.goto("/home");
    await expect(page).toHaveTitle("Home | 1Stocks");
    await expect(page.getByRole("heading", { name: "Start in 2 steps" })).toBeVisible();

    await page.getByRole("button", { name: "Account" }).click();
    await page.getByRole("button", { name: "ID · Indonesia" }).click();
    await expect(page).toHaveTitle("Beranda | 1Stocks");
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
    await expect(page.getByRole("heading", { name: "Mulai dalam 2 langkah" })).toBeVisible();
  });
});
