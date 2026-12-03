import type { BrowserContext, Page } from "@playwright/test";
import { e2eSessionCookie, type E2eFixture } from "../../src/features/account/model/e2e-fixture";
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
  const name = value === "signed-in" ? "Fixture session ready" : "Fixture signed out";
  await expect(page.getByText(name, { exact: true })).toBeAttached();
}
