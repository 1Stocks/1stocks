import { test as base, expect } from "@playwright/test";

const externalService =
  /https?:\/\/(?:[^/]+\.)?(?:privy\.io|li\.fi|li\.quest|openai\.com|solana\.com|helius\.dev|helius-rpc\.com|quiknode\.pro|alchemy\.com|ankr\.com)(?:\/|$)/i;

export const test = base.extend({
  page: async ({ page }, expose) => {
    const leaked: string[] = [];
    await page.route(externalService, (route) => {
      leaked.push(route.request().url());
      return route.abort("blockedbyclient");
    });
    await expose(page);
    expect(leaked, `blocked an external service call:\n${leaked.join("\n")}`).toEqual([]);
  },
});

export { expect };
