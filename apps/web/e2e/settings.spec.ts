import { e2eFixtureWallet } from "./fixtures/app/fixture-cookie";
import { setFixtureSession, waitForFixture } from "./fixtures/session";
import { expect, test } from "./fixtures/test";
import { baseURL } from "./constants";

const signedInRoutes = [
  "/settings",
  "/settings/security",
  "/settings/accounts",
  "/settings/notifications",
  "/settings/appearance",
  "/settings/advanced",
  "/settings/export-key",
  "/help",
  "/disclaimer",
] as const;

test.describe("settings", () => {
  test("shows the settings menu on every signed-in settings page", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    for (const route of signedInRoutes) {
      await page.goto(route);
      await waitForFixture(page, "signed-in");
      const nav = page.getByRole("navigation", { name: "Bagian pengaturan" });
      await expect(nav).toBeVisible();
      await expect(nav.getByRole("link", { name: "Profil" })).toBeVisible();
      await expect(nav.getByRole("button", { name: "Keluar" })).toBeVisible();
    }
  });

  test("hides the settings menu on signed-out help and disclaimer", async ({ page }) => {
    await page.goto("/help");
    await expect(page.getByRole("navigation", { name: "Bagian pengaturan" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Kembali" })).toHaveAttribute("href", "/");

    await page.goto("/disclaimer");
    await expect(page.getByRole("navigation", { name: "Bagian pengaturan" })).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1, name: "Disclaimer" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Kembali" })).toHaveAttribute("href", "/");
  });

  test("moves between settings sections from the menu", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/settings");
    await waitForFixture(page, "signed-in");
    const nav = page.getByRole("navigation", { name: "Bagian pengaturan" });

    await nav.getByRole("link", { name: "Keamanan" }).click();
    await expect(page).toHaveURL(/\/settings\/security$/);
    await expect(nav.getByRole("link", { name: "Keamanan" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await nav.getByRole("link", { name: "Rekening & e-wallet" }).click();
    await expect(page).toHaveURL(/\/settings\/accounts$/);
    await nav.getByRole("link", { name: "Notifikasi" }).click();
    await expect(page).toHaveURL(/\/settings\/notifications$/);
    await nav.getByRole("link", { name: "Tampilan" }).click();
    await expect(page).toHaveURL(/\/settings\/appearance$/);
    await nav.getByRole("link", { name: "Lanjutan" }).click();
    await expect(page).toHaveURL(/\/settings\/advanced$/);
    await nav.getByRole("link", { name: "Bantuan" }).click();
    await expect(page).toHaveURL(/\/help$/);
    await nav.getByRole("link", { name: "Disclaimer" }).click();
    await expect(page).toHaveURL(/\/disclaimer$/);
  });

  test("shows each US person state from the profile preview", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/settings");
    await waitForFixture(page, "signed-in");
    await expect(page.getByText("Fixture Account")).toBeVisible();
    await expect(page.getByText("fixture@example.com")).toBeVisible();
    await expect(page.getByText("Belum diverifikasi", { exact: true })).toBeVisible();
    await expect(page.getByText("Terverifikasi · WNI dari KTP")).toHaveCount(0);

    await page.goto("/settings?kyc=verified");
    await waitForFixture(page, "signed-in");
    await expect(page.getByText("Simulasi pemeriksaan US person.")).toBeVisible();
    await expect(page.getByText("4/4")).toBeVisible();
    await expect(page.getByText("Terverifikasi · WNI dari KTP")).toBeVisible();

    await page.goto("/settings?kyc=review");
    await waitForFixture(page, "signed-in");
    await expect(page.getByText("Sedang ditinjau")).toBeVisible();

    await page.goto("/settings?kyc=us-person");
    await waitForFixture(page, "signed-in");
    await expect(page.getByText("Ditolak · kewarganegaraan AS")).toBeVisible();
    await expect(page.getByText("Akun dibatasi.")).toBeVisible();

    await page.goto("/settings?kyc=indicia");
    await waitForFixture(page, "signed-in");
    await expect(page.getByText("Ditemukan, sudah dikonfirmasi dokumen")).toBeVisible();
  });

  test("links security to the export key warning", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/settings/security");
    await waitForFixture(page, "signed-in");
    await page.getByRole("button", { name: "Export key" }).click();
    await expect(page).toHaveURL(/\/settings\/export-key$/);
    await expect(page.getByRole("button", { name: "Lanjut" })).toBeDisabled();
  });

  test("makes a payout account primary, adds one, and confirms deletion", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/settings/accounts");
    await waitForFixture(page, "signed-in");
    const mandiri = page.getByRole("listitem").filter({ hasText: "Mandiri" });
    await mandiri.getByRole("button", { name: "Jadikan utama" }).click();
    await expect(mandiri.getByText("Utama")).toBeVisible();

    await page.getByRole("button", { name: "Tambah" }).click();
    await page.getByText("BNI", { exact: true }).click();
    await page.getByLabel("Nomor rekening").fill("1234567890");
    await page.getByRole("button", { name: "Verifikasi & simpan" }).click();
    await expect(page.getByText("BNI ****7890")).toBeVisible();

    const bca = page.getByRole("listitem").filter({ hasText: "BCA" });
    await bca.getByRole("button", { name: "Hapus" }).click();
    const dialog = page.getByRole("alertdialog");
    await expect(dialog.getByText("Hapus rekening BCA ****4821?")).toBeVisible();
    await dialog.getByRole("button", { name: "Hapus rekening" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: "BCA" })).toHaveCount(0);
  });

  test("toggles a notification, display currency, and slippage", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/settings/notifications");
    await waitForFixture(page, "signed-in");
    const productNews = page.getByRole("switch", { name: "Info produk dan saham baru" });
    await expect(productNews).not.toBeChecked();
    await productNews.click();
    await expect(productNews).toBeChecked();

    await page.goto("/settings/appearance");
    await waitForFixture(page, "signed-in");
    await page.getByRole("radio", { name: "USD" }).click({ force: true });
    await expect(page.getByRole("radio", { name: "USD" })).toBeChecked();

    await page.goto("/settings/advanced");
    await waitForFixture(page, "signed-in");
    await expect(page.getByRole("img", { name: "Alamat wallet disembunyikan" })).toBeVisible();
    await page.getByRole("radio", { name: "1,0%" }).click({ force: true });
    await expect(page.getByRole("radio", { name: "1,0%" })).toBeChecked();
  });

  test("walks through export key confirm, reveal, copy, and a failed verification", async ({
    page,
  }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/settings/export-key");
    await waitForFixture(page, "signed-in");
    await page.getByRole("checkbox", { name: /menyimpan key/ }).click();
    await page.getByRole("checkbox", { name: /tidak bisa memulihkan/ }).click();
    await page.getByRole("button", { name: "Lanjut" }).click();
    await page.getByRole("button", { name: "Konfirmasi sebagai fixture@example.com" }).click();
    await expect(page.getByRole("img", { name: "Key tersembunyi" })).toBeVisible();
    await page.getByRole("button", { name: "Tampilkan" }).click();
    await expect(page.getByText("Key dibuka di jendela aman mitra.")).toBeVisible();
    await page.getByRole("button", { name: "Sembunyikan" }).click();
    await page.getByRole("button", { name: "Salin" }).click();
    await expect(
      page.getByText("Disalin. Hapus dari clipboard setelah Anda simpan."),
    ).toBeVisible();

    await page.context().addCookies([{ name: "e2e-export", value: "fail", url: baseURL }]);
    await page.goto("/settings/export-key");
    await waitForFixture(page, "signed-in");
    await page.getByRole("checkbox", { name: /menyimpan key/ }).click();
    await page.getByRole("checkbox", { name: /tidak bisa memulihkan/ }).click();
    await page.getByRole("button", { name: "Lanjut" }).click();
    await page.getByRole("button", { name: "Konfirmasi sebagai fixture@example.com" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Verifikasi Google dibatalkan" }),
    ).toBeVisible();
  });

  test("advanced page keeps the wallet address out of the HTML and still copies it", async ({
    page,
    browserName,
  }) => {
    if (browserName !== "webkit") {
      await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    }
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/settings/advanced");
    await waitForFixture(page, "signed-in");
    await expect(page.getByRole("img", { name: "Alamat wallet disembunyikan" })).toBeVisible();

    const html = await page.content();
    expect(html).not.toContain(e2eFixtureWallet);

    if (browserName === "webkit") return;

    await page.getByRole("button", { name: "Salin" }).click();
    await expect(page.getByText("Alamat disalin.")).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe(e2eFixtureWallet);
  });

  test("advanced rows stack on a phone without sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/settings/advanced");
    await waitForFixture(page, "signed-in");

    const label = page.getByText("Penyedia wallet");
    const value = page.getByText("Mitra keamanan akun terenkripsi");
    await expect(label).toBeVisible();
    const labelBox = await label.boundingBox();
    const valueBox = await value.boundingBox();
    if (!labelBox || !valueBox) throw new Error("wallet provider row is missing");
    expect(valueBox.y).toBeGreaterThan(labelBox.y + labelBox.height - 1);

    const chains = page.getByRole("list").filter({ hasText: "Ethereum" });
    const chainBox = await chains.boundingBox();
    if (!chainBox) throw new Error("chain list is missing");
    expect(chainBox.height).toBeGreaterThan(48);

    const overflow = await page.evaluate(() => {
      const main = document.querySelector("main");
      if (!main) return 1;
      return main.scrollWidth - main.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("asks before signing out", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.goto("/settings");
    await waitForFixture(page, "signed-in");
    const nav = page.getByRole("navigation", { name: "Bagian pengaturan" });
    await nav.getByRole("button", { name: "Keluar" }).click();
    const dialog = page.getByRole("alertdialog");
    await dialog.getByRole("button", { name: "Batal" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("Fixture Account")).toBeVisible();

    await nav.getByRole("button", { name: "Keluar" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Keluar" }).click();
    await expect(
      page.getByRole("main").getByRole("button", { name: "Masuk", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Bagian pengaturan" })).toHaveCount(0);
  });
});
