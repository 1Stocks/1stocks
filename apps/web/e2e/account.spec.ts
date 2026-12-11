import { e2eFixtureWallet } from "./fixtures/app/fixture-cookie";
import { setFixtureSession, waitForFixture } from "./fixtures/session";
import { expect, test } from "./fixtures/test";

test.describe("account", () => {
  test("shows guest copy when sign-in is not configured", async ({ page }) => {
    await page.goto("/settings");
    const main = page.getByRole("main");
    await expect(
      main.getByText("Mode tamu. Informasi akun dan dompet tersedia setelah masuk."),
    ).toBeVisible();
    await expect(main.getByRole("button", { name: "Masuk", exact: true })).toHaveCount(0);
  });

  test("shows a signed-out sign-in action without contacting the identity provider", async ({
    page,
  }) => {
    await setFixtureSession(page.context(), "signed-out");
    await page.goto("/settings");
    await waitForFixture(page, "signed-out");

    const main = page.getByRole("main");
    await expect(main.getByText("Mode tamu.")).toHaveCount(0);
    const signIn = main.getByRole("button", { name: "Masuk", exact: true });
    await expect(signIn).toBeEnabled();
    await signIn.click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Belum bisa masuk. Coba lagi." }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/settings$/);
  });

  for (const { fixture, label, address } of [
    { fixture: "external-solana", label: "Wallet eksternal Solana", address: "1111…1111" },
    { fixture: "external-evm", label: "Wallet eksternal EVM", address: "0x00…0001" },
  ] as const) {
    test(`keeps the existing ${fixture} address in settings after reload`, async ({ page }) => {
      await setFixtureSession(page.context(), fixture);
      await page.goto("/settings");
      await waitForFixture(page, fixture);
      const menu = page.getByRole("menu");
      await page.getByRole("button", { name: "Akun", exact: true }).click();
      await expect(menu.getByText(label, { exact: true })).toBeVisible();
      await expect(menu.getByText(address, { exact: true })).toBeVisible();
      await expect(menu.getByText("Wallet bawaan Privy (Solana)", { exact: true })).toHaveCount(0);
      await page.reload();
      await waitForFixture(page, fixture);
      await page.getByRole("button", { name: "Akun", exact: true }).click();
      await expect(menu.getByText(address, { exact: true })).toBeVisible();
      await page.goto("/demo-devnet");
      await expect(
        page.getByText(/Transfer demo memerlukan wallet Solana bawaan Privy/),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Tandatangani dan kirim token demo" }),
      ).toHaveCount(0);
    });
  }

  test("keeps the wallet labels translated in Settings and the Account menu", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (
        message.type() === "error" &&
        /MISSING_MESSAGE|invalid dom property|svg.*error/i.test(message.text())
      ) {
        errors.push(message.text());
      }
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await setFixtureSession(page.context(), "external-solana");
    await page.route("**/api/wallet/solana-balance?*", async (route) => {
      expect(new URL(route.request().url()).searchParams.get("address")).toBe(e2eFixtureWallet);
      await route.fulfill({ json: { cluster: "devnet", lamports: "1500000000" } });
    });
    await page.goto("/settings");
    await waitForFixture(page, "external-solana");
    await page.getByRole("button", { name: "Akun", exact: true }).click();
    const menu = page.getByRole("menu");
    await expect(menu.getByText("Wallet eksternal Solana", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "EN · English" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const account = page.getByRole("button", { name: "Account", exact: true });
    if (!(await menu.isVisible())) await account.click();
    await expect(menu.getByText("External Solana wallet", { exact: true })).toBeVisible();
    await expect(menu.getByText("Devnet balance 1.5 SOL", { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("shows the fixture profile and returns to signed out locally", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/home");
    await waitForFixture(page, "signed-in");
    await page.getByRole("button", { name: "Akun", exact: true }).click();
    await expect(
      page.getByRole("menu").getByText("Fixture Account", { exact: true }),
    ).toBeVisible();

    await page.goto("/settings");
    await waitForFixture(page, "signed-in");
    const main = page.getByRole("main");
    await expect(main.getByText("Fixture Account")).toBeVisible();
    await expect(main.getByText("fixture@example.com")).toBeVisible();

    await page.goto("/settings/advanced");
    await waitForFixture(page, "signed-in");
    await expect(page.getByRole("img", { name: "Alamat wallet disembunyikan" })).toBeVisible();
    await expect(page.getByText(e2eFixtureWallet)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Salin" })).toBeVisible();
    expect(e2eFixtureWallet.startsWith("1111")).toBe(true);

    await page.goto("/settings");
    await waitForFixture(page, "signed-in");
    await page.getByRole("button", { name: "Keluar" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Keluar" }).click();
    await expect(
      page.getByRole("main").getByRole("button", { name: "Masuk", exact: true }),
    ).toBeVisible();
    await page.reload();
    await waitForFixture(page, "signed-out");
  });
});
