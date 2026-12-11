import {
  isScreen,
  scenarioManifest,
  screens,
} from "../src/features/simulation/model/scenario-model";
import { scenarioHref } from "../src/features/simulation/model/scenario-routes";
import { expect, test } from "./fixtures/test";
import { setFixtureSession, waitForFixture } from "./fixtures/session";

test("opens Luthfi’s welcome inside the app and uses the real app sign-in control", async ({
  page,
  context,
}) => {
  await setFixtureSession(context, "signed-out");
  await page.goto("/onboarding");
  await waitForFixture(page, "signed-out");
  await expect(page.getByRole("heading", { name: /Saham Amerika/ })).toBeVisible();
  await expect(page.getByRole("main").getByText(/disclaimer/i)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Tentang 1Stocks" })).toHaveAttribute(
    "href",
    "/tentang",
  );
  await page.getByRole("button", { name: "Masuk dengan Google" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Belum bisa masuk. Coba lagi.",
  );
});

test("serves scenarios on canonical URLs and resumes a regular route without the state parameter", async ({
  page,
}) => {
  const path = scenarioHref("pay", 5);
  await page.goto(path);
  await expect(page).toHaveURL(new RegExp("/deposit/instructions\\?state=5$"));
  await expect(page.getByText("Pembayaran gagal", { exact: true })).toBeVisible();
  await expect(page.getByText("Simulasi · tanpa dana nyata")).toBeVisible();
  await page.getByRole("button", { name: "Buka aplikasi" }).click();
  await expect(page).toHaveURL(/\/deposit\/instructions$/);
  await expect(page.getByText("Belum ada instruksi pembayaran", { exact: true })).toBeVisible();
  await expect(page.getByText("Simulasi · tanpa dana nyata")).toHaveCount(0);
});

test("provides a canonical URL for each prototype state", () => {
  const urls = screens.flatMap((screen) =>
    scenarioManifest[screen].states.map((_, index) => scenarioHref(screen, index)),
  );
  expect(screens.every(isScreen)).toBe(true);
  expect(new Set(urls).size).toBe(161);
});

test("filters the normal market by Luthfi’s healthcare category", async ({ page }) => {
  await page.goto("/markets");
  await expect(
    page
      .getByRole("region", { name: "Daftar saham" })
      .getByText("Apple", { exact: true })
      .filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: /Kesehatan/ }).click();
  await expect(page.getByRole("tab", { name: /Kesehatan/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(
    page.getByText("Eli Lilly", { exact: true }).filter({ visible: true }),
  ).toBeVisible();
  await expect(page.getByText("Simulasi · tanpa dana nyata")).toHaveCount(0);
});

test("a first login from Goldify follows and resumes Luthfi onboarding", async ({
  page,
  context,
  baseURL,
}) => {
  await setFixtureSession(context, "signed-out");
  await context.addCookies([{ name: "e2e-login-result", value: "new", url: baseURL! }]);
  await page.goto("/");
  await waitForFixture(page, "signed-out");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("24 jam dalam Rupiah.");
  await page.getByRole("button", { name: "Masuk dengan Google" }).first().click();
  await expect(page).toHaveURL(/\/onboarding\/setup$/);
  await expect(page.getByRole("heading", { name: "Menyiapkan akun" })).toBeVisible();
  await expect(page.getByText("Siapkan wallet Solana", { exact: true })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByText(/disclaimer/i)).toHaveCount(0);

  await page.goto("/");
  await waitForFixture(page, "signed-in");
  const resume = page.getByRole("button", { name: "Lanjutkan penyiapan akun", exact: true });
  await expect(resume).toHaveAttribute("href", "/onboarding/setup");
  await resume.click();
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await expect(page).toHaveURL(/\/onboarding\/identity$/);
  await expect(page.getByText("Layanan verifikasi identitas belum terhubung.")).toBeVisible();
  await expect(main.getByRole("listitem").filter({ hasText: "Verifikasi wajah" })).toBeVisible();
  await expect(main.getByText(/disclaimer/i)).toHaveCount(0);
  await page.getByRole("button", { name: "Lihat profil", exact: true }).click();
  await expect(page).toHaveURL(/\/onboarding\/profile$/);
  await expect(page.getByText("fixture@example.com", { exact: true })).toBeVisible();
  await expect(main.locator('a[href="/settings"]')).toHaveCount(0);
  await expect(main.getByText(/disclaimer/i)).toHaveCount(0);
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await expect(page).toHaveURL(/\/onboarding\/us-status$/);
  await expect(main.getByText("Simulasi demo", { exact: true })).toBeVisible();
  await expect(main.getByRole("status")).toContainText("Simulasi pemeriksaan selesai");
  await expect(main.getByRole("status")).toContainText("Status AS Anda belum diverifikasi.");
  await expect(main.getByText(/disclaimer/i)).toHaveCount(0);
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await expect(page).toHaveURL(/\/onboarding\/risks$/);
  const finish = page.getByRole("button", { name: "Masuk ke Beranda", exact: true });
  const disclaimer = main.getByRole("button", { name: "Baca disclaimer lengkap" });
  const checks = main.getByRole("checkbox");
  await expect(finish).toBeDisabled();
  await expect(disclaimer).toHaveCount(1);
  await checks.first().click();
  await disclaimer.click();
  const dialog = page.getByRole("dialog", { name: "Disclaimer" });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/onboarding\/risks$/);
  await dialog.getByRole("button", { name: "Kembali ke persetujuan risiko" }).click();
  await expect(dialog).toBeHidden();
  await expect(disclaimer).toBeFocused();
  await expect(checks.first()).toBeChecked();
  await expect(finish).toBeDisabled();
  for (const checkbox of (await checks.all()).slice(1)) await checkbox.click();
  await finish.click();
  await expect(page).toHaveURL(/\/home$/);

  await page.goto("/");
  await waitForFixture(page, "signed-in");
  await expect(page.getByRole("button", { name: "Buka Beranda" })).toHaveAttribute("href", "/home");
  await expect(resume).toHaveCount(0);
});

test("a returning login from Goldify opens the main app directly", async ({
  page,
  context,
  baseURL,
}) => {
  await setFixtureSession(context, "signed-out");
  await context.addCookies([{ name: "e2e-login-result", value: "returning", url: baseURL! }]);
  await page.goto("/");
  await waitForFixture(page, "signed-out");
  await page.getByRole("button", { name: "Masuk dengan Google" }).first().click();
  await expect(page).toHaveURL(/\/home$/);
});
