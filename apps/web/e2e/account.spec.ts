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
    await expect(main.getByRole("button", { name: "Masuk dengan Google" })).toHaveCount(0);
  });

  test("shows a signed-out sign-in action without contacting the identity provider", async ({
    page,
  }) => {
    await setFixtureSession(page.context(), "signed-out");
    await page.goto("/settings");
    await waitForFixture(page, "signed-out");

    const main = page.getByRole("main");
    await expect(main.getByText("Mode tamu.")).toHaveCount(0);
    const signIn = main.getByRole("button", { name: "Masuk dengan Google" });
    await expect(signIn).toBeEnabled();
    await signIn.click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Google belum bisa terhubung. Coba lagi." }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/settings$/);
  });

  test("shows the fixture profile and returns to signed out locally", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/home");
    await waitForFixture(page, "signed-in");
    await expect(page.getByRole("main").getByText("Halo, Fixture Account")).toBeVisible();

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
    await expect(page.getByRole("button", { name: "Masuk dengan Google" })).toBeVisible();
  });
});
