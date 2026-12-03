import { expect, test } from "./fixtures/test";

test.describe("not found", () => {
  test("returns 404 for an unknown page and the production dev screen", async ({ page }) => {
    const missing = await page.goto("/not-a-real-page");
    expect(missing?.status()).toBe(404);

    const devScreen = await page.goto("/dev/ui");
    expect(devScreen?.status()).toBe(404);
  });
});
