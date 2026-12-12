import { expect, test } from "./fixtures/test";

test.describe("home", () => {
  test("shows the empty dashboard and reaches another page from the menu", async ({ page }) => {
    await page.goto("/home");

    await expect(page).toHaveTitle("Beranda | 1Stocks");
    await expect(page.getByRole("heading", { level: 1, name: "Beranda" })).toBeVisible();
    await expect(page.getByText("Selamat datang")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Mulai dalam 2 langkah" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Deposit sekarang" })).toHaveAttribute(
      "href",
      "/deposit",
    );
    await expect(page.getByRole("button", { name: "Lihat semua →" })).toHaveAttribute(
      "href",
      "/markets",
    );

    await page.getByRole("button", { name: "Notifikasi" }).click();
    await expect(page.getByText("Belum ada notifikasi di kategori ini.")).toBeVisible();

    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Aset" }).click();
    await page.getByRole("menuitem", { name: /Portofolio saham/ }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(page.getByRole("heading", { level: 1, name: "Portofolio" })).toBeVisible();
  });
  test("keeps the native marquee when the price feed is empty and routes the selected stock", async ({
    page,
  }) => {
    await page.route("**/api/markets/prices", (route) => route.fulfill({ json: {} }));
    await page.goto("/markets");
    const ticker = page.getByRole("region", { name: "Ticker saham AS" });
    const track = ticker.locator(".animate-ticker-marquee");
    await expect(track).toBeVisible();
    for (const symbol of ["AAPL", "TSLA", "NVDA", "MSFT", "GOOGL", "AMZN", "META"]) {
      await expect(ticker.getByRole("link", { name: new RegExp(symbol) })).toHaveAttribute(
        "href",
        `/stocks/${symbol.toLowerCase()}`,
      );
    }
    const apple = ticker.getByRole("link", { name: /AAPL/ });
    await expect(apple.locator("[data-reference-price]")).toHaveText("—");
    await ticker.getByRole("link", { name: /TSLA/ }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/stocks\/tsla$/);
  });

  test("opens Portofolio from Aset when the pointer enters before the click", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 840 });
    await page.goto("/markets");
    await expect(page.getByRole("button", { name: "Beli AAPL", exact: true })).toBeVisible();
    const assets = page.getByRole("button", { name: "Aset", exact: true });
    await assets.hover();
    await assets.click();
    const portfolio = page.getByRole("menuitem", { name: /Portofolio saham/ });
    await expect(portfolio).toHaveAttribute("href", "/portfolio");
    await portfolio.getByText(/Belum ada saham|saham dimiliki/).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(page.getByRole("heading", { level: 1, name: "Portofolio" })).toBeVisible();
  });

  test("moves prototype prices while keeping the Twelve Data price in the marquee", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.route("**/api/markets/prices", (route) =>
      route.fulfill({
        json: {
          AAPL: { source: "demo", usd: 250, idr: 4_600_000, changePct: 1 },
          TSLA: { usd: 230, idr: 4_200_000, changePct: 0.5, timestamp: 1_796_942_700_000 },
        },
      }),
    );
    await page.goto("/markets");
    const ticker = page.getByRole("region", { name: "Ticker saham AS" });
    const apple = ticker.getByRole("link", { name: /AAPL/ });
    await expect(apple.getByTitle("Referensi prototype 1Stocks")).toBeVisible();
    const value = apple.locator("[data-reference-price]");
    const previous = await value.textContent();
    await expect(value).not.toHaveText(previous ?? "", { timeout: 12_000 });
    const tesla = ticker.getByRole("link", { name: /TSLA/ });
    await expect(tesla.getByText("Twelve Data")).toBeVisible();
    await expect(tesla.locator("[data-reference-price]")).toHaveText(/230,00/);
  });

  test("keeps the marquee filled at the end of each loop without prices", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.route("**/api/markets/prices", (route) => route.fulfill({ json: {} }));
    await page.goto("/markets");
    const ticker = page.getByRole("region", { name: "Ticker saham AS" });

    await expect
      .poll(() =>
        ticker.evaluate((region) => {
          const track = region.querySelector(".animate-ticker-marquee");
          const animation = track?.getAnimations()[0];
          const lastItem = track?.lastElementChild;
          if (!animation?.effect || !lastItem) return Infinity;

          animation.pause();
          animation.currentTime = Number(animation.effect.getComputedTiming().duration) - 1;
          const rightInset = Number.parseFloat(getComputedStyle(region).paddingRight);
          const edge = region.getBoundingClientRect().right - rightInset;
          return edge - lastItem.getBoundingClientRect().right;
        }),
      )
      .toBeLessThan(2);
  });
});
