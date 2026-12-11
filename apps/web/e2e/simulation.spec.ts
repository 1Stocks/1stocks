import { expect, test } from "@playwright/test";

test("keeps a prototype deposit in the prototype history", async ({ page }) => {
  await page.goto("/deposit?demo=1");
  await page.getByRole("button", { name: "Rp500.000", exact: true }).click();
  await page.getByRole("button", { name: "Lanjut bayar" }).click();
  await page.getByRole("button", { name: "Simulasikan pembayaran" }).click();
  await page.getByRole("button", { name: "Simulasikan konfirmasi" }).click();
  await expect(page.getByText("Rp500.000 sudah masuk ke balance Rupiah.")).toBeVisible();
  await page.getByRole("button", { name: "Lihat riwayat simulasi" }).click();
  await expect(page).toHaveURL(/\/history\?demo=1$/);
  await expect(page.getByText(/Rp500.000/).first()).toBeVisible();
  await page.goto("/history?jenis=deposit");
  await expect(page.getByText("Rp500.000", { exact: true })).toHaveCount(0);
});

test("walks from a sample payment through issuer choice to wallet-independent holdings", async ({
  page,
}) => {
  await page.goto("/simulasi/deposit/1");
  await expect(page.locator("[data-simulation-ready]")).toHaveAttribute(
    "data-simulation-ready",
    "true",
  );
  await page.getByRole("button", { name: "Lanjut bayar" }).click();
  await expect(page.getByRole("heading", { name: "Instruksi bayar" })).toBeVisible();
  await page.getByRole("button", { name: "Simulasikan pembayaran" }).click();
  await page.getByRole("button", { name: "Simulasikan konfirmasi" }).click();
  await expect(page.getByText("Rp1.000.000 sudah masuk ke balance Rupiah.")).toBeVisible();
  await page.getByRole("button", { name: "Lihat portofolio" }).click();
  await expect(page.getByRole("heading", { name: "Portofolio", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Jelajahi pasar" }).click();
  await page.getByRole("button", { name: /Apple AAPL/ }).click();
  await page.getByRole("button", { name: "Rp100.000", exact: true }).click();
  await page.getByRole("button", { name: "Tinjau estimasi" }).click();
  await page.getByRole("button", { name: "AAPLx", exact: true }).click();
  await page.getByRole("button", { name: "Tinjau estimasi" }).click();
  await expect(page.getByText("AAPLx · xStocks (Kraken)")).toBeVisible();
  await page.getByRole("button", { name: "Konfirmasi beli", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Pembelian berhasil" })).toBeVisible();
  await page.getByRole("button", { name: "Lihat portofolio" }).click();
  await expect(page.getByRole("cell", { name: "AAPLx", exact: true })).toBeVisible();
  await expect(page.getByText("Rp900.000", { exact: true })).toBeVisible();
});

test("loads the missing-results, restricted and near-expiry states by deep link", async ({
  page,
}) => {
  await page.goto("/simulasi/markets/3");
  await expect(page.getByText("Tidak ada hasil untuk")).toBeVisible();
  await page.goto("/simulasi/stock/20");
  await expect(page.getByText("Akun dibatasi. Beli dan deposit tidak tersedia.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Tinjau estimasi" })).toBeDisabled();
  await page.goto("/simulasi/pay/2");
  await expect(page.getByRole("heading", { name: "Instruksi bayar" })).toBeVisible();
  await expect(page.getByText("QRIS · DEMO")).toBeVisible();
  await expect(page.getByText(/^0:(4[0-9]|3[0-9])$/)).toBeVisible();
});
