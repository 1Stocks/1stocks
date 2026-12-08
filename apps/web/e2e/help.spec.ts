import { setFixtureSession, waitForFixture } from "./fixtures/session";
import { expect, test } from "./fixtures/test";

test.describe("help", () => {
  test("opens a frequently asked question", async ({ page }) => {
    await page.goto("/help");
    await expect(page).toHaveTitle("Bantuan | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Bantuan" })).toBeVisible();

    const question = page.getByRole("button", { name: "Bagaimana 1stocks memilih?" });
    await question.click();
    await expect(
      page.getByText(
        "Pertama, token harus lolos syarat wajib: cadangan 1:1, likuiditas cukup untuk ukuran order Anda, dan sedang bisa diperdagangkan.",
      ),
    ).toBeVisible();
  });

  test("shows the settings menu after sign-in", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/help");
    await waitForFixture(page, "signed-in");
    await expect(page.getByRole("navigation", { name: "Bagian pengaturan" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Kembali" })).toHaveCount(0);
  });
});
