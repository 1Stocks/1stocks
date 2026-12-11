import { supportedStockPath } from "./constants";
import { expect, test } from "./fixtures/test";

test.describe("live activity", () => {
  test("prepends a new just-bought row from the mock stream", async ({ page }) => {
    await page.goto(supportedStockPath);
    const card = page.getByRole("region", { name: "Baru saja dibeli" });
    const rows = card.getByRole("listitem");
    await expect(rows.first()).toBeVisible();
    const firstId = await rows.first().getAttribute("data-event-id");
    expect(firstId).toBeTruthy();
    await expect
      .poll(async () => rows.first().getAttribute("data-event-id"), { timeout: 8_000 })
      .not.toBe(firstId);
    await expect(rows).toHaveCount(6);
  });
});
