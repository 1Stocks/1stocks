import { expect, test } from "./fixtures/test";

test("serves the regular app for old scenario links", async ({ page, request }) => {
  expect((await request.get("/simulasi")).status()).toBe(404);
  await page.goto("/home?state=0");
  await expect(page.getByRole("heading", { name: "Beranda", exact: true })).toBeVisible();
  await expect(page.getByText("Simulasi · tanpa dana nyata")).toHaveCount(0);
});
