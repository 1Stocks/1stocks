import { expect, test } from "./fixtures/test";

test("links buy and sell for non-Apple stocks on desktop and mobile", async ({ page }) => {
  await page.goto("/markets");
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 840 });
    await expect(page.getByRole("button", { name: "Beli TSLA", exact: true })).toHaveAttribute(
      "href",
      "/stocks/tsla",
    );
    await expect(page.getByRole("button", { name: "Jual TSLA", exact: true })).toHaveAttribute(
      "href",
      "/stocks/tsla?side=sell",
    );
  }
});

test("shows issuer chips and the Twelve Data reference price", async ({ page }) => {
  await page.unroute("**/api/stocks/**/profile");
  await page.route("**/api/markets/prices", (route) =>
    route.fulfill({
      json: {
        AAPL: { usd: 123.45, idr: 2_000_000, changePct: 1.15, timestamp: 1_796_942_700_000 },
      },
    }),
  );
  await page.goto("/stocks/aapl");
  const header = page
    .locator("header")
    .filter({ has: page.getByRole("heading", { name: "Apple Inc." }) });
  await expect(header.getByText(/AAPL\/IDR.*Token saham/)).toBeVisible();
  for (const issuer of ["AAPLB", "AAPLon", "AAPLx"]) {
    await expect(header.getByText(issuer, { exact: true })).toBeVisible();
  }
  await expect(header.getByText("Twelve Data")).toBeVisible();
  await expect(header.getByText(/Penutupan/)).toBeVisible();
  await expect(header.locator("[data-reference-price=AAPL]")).toHaveText("Rp2.000.000");
  await expect(header.getByText(/123,45/)).toBeVisible();
  await page
    .getByRole("button", { name: /Ganti saham|Pilih saham/ })
    .first()
    .press("Enter");
  await expect(page.getByRole("textbox", { name: /Ganti saham|Pilih saham/ })).toBeVisible();
});

test("leaves the reference price blank for stocks outside the feed list", async ({ page }) => {
  await page.unroute("**/api/stocks/**/profile");
  await page.route("**/api/markets/prices", (route) => route.fulfill({ json: {} }));
  await page.goto("/stocks/meli");
  const value = page.locator("header [data-reference-price=MELI]");
  await expect(value).toHaveText("—");
  await expect(value).toHaveAttribute("aria-label", "Belum ada harga");
});

test("saves and withdraws demo shares through the prototype Earn flow", async ({ page }) => {
  await page.goto("/earn?symbol=AAPL");
  const form = page.getByRole("region", { name: "Kelola saham di Earn" });
  const save = form.getByRole("button", { name: "Simpan ke Earn" });
  const amount = form.getByRole("textbox", { name: "Jumlah" });
  await expect(page.getByRole("heading", { name: "Proyeksi 12 bulan" })).toBeVisible();
  await expect(save).toBeDisabled();

  await amount.fill("0,00001");
  await expect(form.getByRole("alert")).toContainText("Minimal 0,0001 saham");
  await amount.fill("1");
  await expect(form.getByRole("alert")).toContainText("Jumlah melebihi saham");
  await form.getByRole("button", { name: "50%" }).click();
  await expect(amount).toHaveValue("0,06");
  await save.click();
  const review = page.getByRole("dialog", { name: "Simpan ke Earn" });
  await expect(review.getByRole("button", { name: "Konfirmasi" })).toBeDisabled();
  await review.getByRole("switch", { name: "Auto-invest return" }).click();
  await review.getByRole("checkbox", { name: /Saya paham risiko/ }).check();
  await review.getByRole("button", { name: "Konfirmasi" }).click();
  await expect(page.getByRole("dialog", { name: "Saham masuk ke Earn" })).toBeVisible();
  await page.getByRole("button", { name: "Selesai" }).click();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Posisi Earn" })).toBeVisible();
  await expect(page.getByText("Auto-invest aktif")).toBeVisible();
  await form.getByRole("button", { name: "Tarik", exact: true }).click();
  await form.getByRole("button", { name: "Maks" }).click();
  await form.getByRole("button", { name: "Tarik dari Earn" }).click();
  await page
    .getByRole("dialog", { name: "Tarik dari Earn" })
    .getByRole("button", { name: "Konfirmasi" })
    .click();
  await page.getByRole("button", { name: "Selesai" }).click();
  await expect(page.getByRole("heading", { name: "Posisi Earn" })).toHaveCount(0);

  await page.getByRole("searchbox", { name: "Cari nama atau ticker" }).fill("MSFT");
  await page.getByRole("button", { name: /Microsoft MSFT/ }).click();
  await expect(form.getByRole("button", { name: "Beli Microsoft" })).toHaveAttribute(
    "href",
    "/stocks/msft",
  );

  await page.goto("/history");
  const saved = page.getByRole("button", { name: /Simpan ke Earn AAPL/ });
  const withdrawn = page.getByRole("button", { name: /Tarik dari Earn AAPL/ });
  await expect(saved).toContainText("0,06 saham");
  await expect(withdrawn).toContainText("0,06 saham");
  await expect(saved.or(withdrawn).first()).toContainText("Tarik dari Earn");

  await page.getByRole("button", { name: "Earn", exact: true }).click();
  await expect(saved).toBeVisible();
  await expect(withdrawn).toBeVisible();
  await page.getByRole("button", { name: "Withdraw", exact: true }).click();
  await expect(withdrawn).toBeVisible();
  await expect(saved).toHaveCount(0);
  await withdrawn.click();
  const withdrawalDetails = page.getByRole("dialog");
  await expect(withdrawalDetails).toContainText("Simulasi Earn");
  await expect(withdrawalDetails).toContainText("0,06 saham");
});

test("opens Earn from the Home card", async ({ page }) => {
  await page.goto("/home");
  await page
    .getByRole("region", { name: "Earn" })
    .getByRole("button", { name: "Mulai Earn" })
    .click();
  await expect(page).toHaveURL(/\/earn$/);
  await expect(page.getByRole("heading", { name: "Earn", exact: true })).toBeVisible();
});

test("links the desktop Order menu to trading history", async ({ page, isMobile }) => {
  test.skip(isMobile, "Order is a desktop navigation menu.");
  await page.goto("/home");
  await page.getByRole("button", { name: "Order", exact: true }).press("Enter");
  await page.getByRole("menuitem", { name: /Riwayat trading/i }).click();
  await expect(page).toHaveURL(/\/history\?jenis=trading$/);
  await expect(page.getByRole("button", { name: "Trading", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
});
