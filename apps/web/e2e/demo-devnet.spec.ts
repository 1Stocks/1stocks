import { setFixtureSession, waitForFixture } from "./fixtures/session";
import { expect, test } from "./fixtures/test";

test.describe("demo devnet", () => {
  test("asks a guest to sign in and does not show the transfer form", async ({ page }) => {
    await page.goto("/demo-devnet");
    await expect(page).toHaveTitle("Demo Solana Devnet | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Demo Solana Devnet" })).toBeVisible();
    await expect(
      page.getByText("Masuk melalui Privy diperlukan untuk menandatangani transfer devnet."),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Tandatangani dan kirim token demo" }),
    ).toHaveCount(0);
  });

  test("shows the sign-in button for a signed-out fixture session", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-out");
    await page.goto("/demo-devnet");
    await waitForFixture(page, "signed-out");
    await expect(page.getByRole("button", { name: "Masuk dengan Google" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Tandatangani dan kirim token demo" }),
    ).toHaveCount(0);
  });

  test("does not sign a devnet transfer", async () => {
    test.skip(
      true,
      "Signing a transfer needs a real Privy embedded wallet and a devnet RPC. The guest and signed-out gates above cover the page without those credentials.",
    );
  });
});
