import type { Page } from "@playwright/test";
import { expect } from "./test";

export async function openAppNav(page: Page) {
  const markets = page.getByRole("link", { name: "Pasar", exact: true });
  if (await markets.isVisible()) return;
  await page.getByRole("button", { name: "Buka atau tutup menu" }).click();
  await expect(markets).toBeVisible();
}
