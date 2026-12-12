import { test as base, expect } from "@playwright/test";
import { tradingProfileFixture } from "./trading-profile";

const externalService =
  /https?:\/\/(?:[^/]+\.)?(?:privy\.io|li\.fi|li\.quest|openai\.com|solana\.com|helius\.dev|helius-rpc\.com|quiknode\.pro|alchemy\.com|ankr\.com)(?:\/|$)/i;

const tradingView = /https?:\/\/(?:[^/]+\.)?(?:tradingview|tradingview-widget)\.com\//i;

export const test = base.extend({
  page: async ({ page }, expose) => {
    const leaked: string[] = [];
    await page.route(externalService, (route) => {
      leaked.push(route.request().url());
      return route.abort("blockedbyclient");
    });
    await page.route(tradingView, (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: "/* tradingview stub */",
      }),
    );
    await page.route("**/api/stocks/**/profile", async (route) => {
      const symbol = new URL(route.request().url()).pathname.split("/").at(-2) ?? "";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(tradingProfileFixture(symbol)),
      });
    });
    await expose(page);
    expect(leaked, `blocked an external service call:\n${leaked.join("\n")}`).toEqual([]);
  },
});

export { expect };
