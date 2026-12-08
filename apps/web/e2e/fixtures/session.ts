import type { BrowserContext, Page } from "@playwright/test";
import { e2eSessionCookie, type E2eFixture } from "./app/fixture-cookie";
import { baseURL } from "../constants";
import { expect } from "./test";

export async function setFixtureSession(context: BrowserContext, value: E2eFixture) {
  await context.addCookies([
    {
      name: e2eSessionCookie,
      value,
      url: baseURL,
    },
  ]);
}

export async function waitForFixture(page: Page, value: E2eFixture) {
  const name = value === "signed-out" ? "Fixture signed out" : "Fixture session ready";
  await expect(page.getByText(name, { exact: true })).toBeAttached();
}
