import { e2eFixtureWallet } from "../src/features/account/model/e2e-fixture";
import { setFixtureSession, waitForFixture } from "./fixtures/session";
import { expect, test } from "./fixtures/test";

test.describe("portfolio", () => {
  test("asks a guest to sign in before reading balances", async ({ page }) => {
    await page.goto("/portfolio");
    await expect(page).toHaveTitle("Portofolio | 1Stocks");
    await expect(
      page.getByText("Masuk untuk melihat saldo AAPLx dan AAPLon dari dompet Solana."),
    ).toBeVisible();
    await expect(
      page.getByText("Dompet tersedia setelah masuk dengan akun yang terhubung."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Jelajahi Pasar" })).toHaveAttribute(
      "href",
      "/markets",
    );
  });

  test("renders mocked mainnet holdings and a devnet balance", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.route("**/api/wallet/official-holdings**", async (route) => {
      const address = new URL(route.request().url()).searchParams.get("address");
      expect(address).toBe(e2eFixtureWallet);
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          cluster: "mainnet-beta",
          holdings: [
            {
              token: "AAPLx",
              account: "fixture-holding-account",
              amountAtomic: "125000000",
              amountDisplay: "1.25",
            },
          ],
        }),
      });
    });
    await page.route("**/api/wallet/solana-balance**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ cluster: "devnet", lamports: "1500000000" }),
      });
    });

    await page.goto("/portfolio");
    await waitForFixture(page, "signed-in");
    await expect(page.getByRole("listitem").filter({ hasText: "1,25" })).toBeVisible();
    await expect(page.getByText("Saldo devnet 1,5 SOL")).toBeVisible();
    await expect(
      page.getByText("Masuk untuk melihat saldo AAPLx dan AAPLon dari dompet Solana."),
    ).toBeHidden();
  });

  test("shows a holdings error when the mocked wallet read fails", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.route("**/api/wallet/official-holdings**", async (route) => {
      await route.fulfill({
        status: 502,
        contentType: "application/json",
        body: JSON.stringify({ code: "HOLDINGS_UNAVAILABLE" }),
      });
    });
    await page.route("**/api/wallet/solana-balance**", async (route) => {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ code: "RPC_NOT_CONFIGURED" }),
      });
    });

    await page.goto("/portfolio");
    await waitForFixture(page, "signed-in");
    await expect(page.getByText("Saldo mainnet belum bisa dimuat.")).toBeVisible();
    await expect(page.getByText("Saldo devnet belum dikonfigurasi.")).toBeVisible();
  });

  test("wallet endpoints reject a bad address and skip an unconfigured balance", async ({
    request,
  }) => {
    const balance = await request.get("/api/wallet/solana-balance?address=invalid");
    expect(balance.status()).toBe(400);
    expect(await balance.json()).toEqual({ code: "INVALID_ADDRESS" });

    const unconfigured = await request.get(
      "/api/wallet/solana-balance?address=11111111111111111111111111111111",
    );
    expect(unconfigured.status()).toBe(503);
    expect(await unconfigured.json()).toEqual({ code: "RPC_NOT_CONFIGURED" });

    const holdings = await request.get("/api/wallet/official-holdings?symbol=AAPL&address=invalid");
    expect(holdings.status()).toBe(400);
    expect(await holdings.json()).toEqual({ code: "INVALID_ADDRESS" });
  });
});
