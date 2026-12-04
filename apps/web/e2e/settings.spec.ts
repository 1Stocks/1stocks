import { expect, test } from "./fixtures/test";

test.describe("settings", () => {
  test("explains that profile and passkey settings are not available", async ({ page }) => {
    await page.goto("/settings");
    await expect(page).toHaveTitle("Pengaturan | 1Stocks");
    await expect(
      page.getByText(
        "Verifikasi identitas, rekening bank, dan perubahan profil belum tersedia di demo ini.",
      ),
    ).toBeVisible();

    await page
      .getByRole("navigation", { name: "Bagian pengaturan" })
      .getByRole("button", { name: "Keamanan" })
      .click();
    await expect(page).toHaveURL(/\/settings\/security$/);
    await expect(page).toHaveTitle("Keamanan | 1Stocks");
    await expect(
      page.getByText(
        "Pengaturan passkey dan pengelolaan akses perangkat belum tersedia di demo ini.",
      ),
    ).toBeVisible();
  });
});
