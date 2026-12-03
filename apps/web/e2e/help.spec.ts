import { expect, test } from "./fixtures/test";

test.describe("help", () => {
  test("opens a frequently asked question", async ({ page }) => {
    await page.goto("/help");
    await expect(page).toHaveTitle("Bantuan | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Bantuan" })).toBeVisible();

    const question = page.getByRole("button", { name: "Apa itu token saham?" });
    await question.click();
    await expect(
      page.getByText(
        "Token saham memberi eksposur terhadap perubahan nilai saham acuan. Hak pemegang dan risikonya mengikuti ketentuan masing-masing penerbit.",
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Baca risiko dan disclaimer →" }),
    ).toHaveAttribute("href", "/#disclaimer");
  });
});
