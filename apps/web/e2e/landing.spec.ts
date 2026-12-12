import { setFixtureSession, waitForFixture } from "./fixtures/session";
import { expect, test } from "./fixtures/test";

test.describe("1stocks landing", () => {
  test("renders the main sections and usable navigation without overflow", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("24 jam dalam Rupiah.");
    await expect(page.getByRole("heading", { name: "Fitur untuk investor modern" })).toBeAttached();
    await expect(
      page.getByRole("heading", { name: "Wawasan Pasar Saham AS", level: 2, exact: true }),
    ).toBeAttached();
    await expect(page.locator("#faq [data-slot=accordion-item]")).toHaveCount(5);
    const menu = page.locator("header").first().getByRole("button", { name: "Menu" });
    if (await menu.isVisible()) await menu.click();
    await expect(
      page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link", { name: "Fitur" }),
    ).toHaveAttribute("href", "#fitur");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      await page.evaluate(() => innerWidth),
    );
    expect(errors).toEqual([]);
  });

  test("uses a compact mobile navbar and closes the menu after navigation", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 780 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const navbar = page.locator("header").first();
    const toggle = navbar.getByRole("button", { name: "Menu" });
    const links = navbar.locator("nav");
    const start = navbar.locator('a[href="#mulai"]');
    await expect(start).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(links).toBeHidden();
    const closed = await navbar.boundingBox();

    await toggle.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(links).toBeVisible();
    await expect(start).toBeVisible();
    expect((await navbar.boundingBox())?.height).toBe(closed?.height);
    await page.keyboard.press("Tab");
    await expect(links.getByRole("link", { name: "Tentang" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(links).toBeHidden();
    await expect(toggle).toBeFocused();

    await toggle.click();
    await page.mouse.click(4, 120);
    await expect(links).toBeHidden();

    await toggle.click();
    await links.getByRole("link", { name: "Fitur" }).click();
    await expect(page).toHaveURL(/#fitur$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await start.click();
    await expect(page).toHaveURL(/#mulai$/);
    await expect(start).toBeHidden();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("flattens the dashboard and moves the coins in opposite directions during scroll", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const dashboard = page.locator("[data-goldify-dashboard]");
    const coin = (side: string) => page.locator(`[data-goldify-coin="${side}"]`);
    const rotation = () =>
      dashboard.evaluate((node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m22);
    const offset = (side: string) =>
      coin(side).evaluate((node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m42);
    await expect.poll(rotation).toBeLessThan(0.995);
    const [left, right] = await Promise.all([offset("left"), offset("right")]);
    await page.evaluate(() => scrollTo({ top: 760, behavior: "instant" }));
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThanOrEqual(620);
    await expect.poll(rotation).toBeGreaterThan(0.995);
    await expect.poll(() => offset("left")).toBeGreaterThan(left + 8);
    await expect.poll(() => offset("right")).toBeLessThan(right - 8);
  });

  test("updates both sticky sequences and respects reduced motion", async ({ page }) => {
    const hydrationErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" && /hydrat|#418/i.test(message.text())) {
        hydrationErrors.push(message.text());
      }
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("[data-goldify-dashboard]")).toHaveCSS("transform", "none");
    await expect(page.locator("[data-goldify-marquee]")).toHaveCSS("animation-name", "none");
    await expect(page.locator("[data-goldify-gauge-needle]")).toHaveCSS("transform", "none");
    for (const id of ["cara-kerja", "edukasi"]) {
      const cards = page.locator(`#${id} li[data-active]`);
      await expect(cards.first()).toHaveAttribute("data-active", "true");
      await cards.last().evaluate((node) => node.scrollIntoView({ block: "center" }));
      await expect(cards.last()).toHaveAttribute("data-active", "true");
    }
    expect(hydrationErrors).toEqual([]);
  });

  test("keeps the Process and Learn sidebars pinned through desktop scroll", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const id of ["cara-kerja", "edukasi"]) {
      const section = page.locator(`#${id}`);
      const sidebar = section.locator(":scope > div").first();
      await expect(sidebar).toHaveCSS("position", "sticky");
      const positions = await section.evaluate(async (node) => {
        const sidebar = node.firstElementChild!;
        const top = node.getBoundingClientRect().top + scrollY;
        const padding = Number.parseFloat(getComputedStyle(node).paddingTop);
        const scrollToOffset = async (offset: number) => {
          scrollTo({ top: top + padding + offset, behavior: "instant" });
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
          return sidebar.getBoundingClientRect().top;
        };
        return [await scrollToOffset(60), await scrollToOffset(160)];
      });
      expect(positions[0]).toBeGreaterThan(0);
      expect(positions[0]).toBeCloseTo(positions[1], 0);
    }
  });

  test("immediately reveals a focused footer link for keyboard navigation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Navigasi footer" });
    const link = nav.getByRole("link", { name: "Beranda" });
    const reveal = nav.locator("[data-landing-reveal]").first();
    await expect(reveal).not.toHaveCSS("opacity", "1");
    await link.evaluate((node) => (node as HTMLElement).focus({ preventScroll: true }));
    await expect(link).toBeFocused();
    await expect(reveal).toHaveCSS("opacity", "1");
    await expect(reveal).toHaveCSS("transform", "none");
  });

  test("runs the marquee continuously under the pointer without controls", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const marquee = page.getByRole("region", { name: "Ekosistem keuangan" });
    const track = marquee.locator("[data-goldify-marquee]");
    await expect(marquee.getByRole("button")).toHaveCount(0);
    await expect(track).toHaveCSS("animation-iteration-count", "infinite");
    await marquee.hover();
    await expect(track).toHaveCSS("animation-play-state", "running");
    const transform = await track.evaluate((node) => getComputedStyle(node).transform);
    await expect
      .poll(() => track.evaluate((node) => getComputedStyle(node).transform))
      .not.toBe(transform);
    const seam = await track.evaluate((node) => {
      const animation = node.getAnimations()[0];
      const duration = Number(animation.effect?.getTiming().duration);
      animation.pause();
      animation.currentTime = duration - 1;
      const continuation = node.children[1].getBoundingClientRect().left;
      animation.currentTime = 0;
      const first = node.children[0].getBoundingClientRect().left;
      animation.play();
      const remainingWidth = [...node.children]
        .slice(1)
        .reduce((width, copy) => width + copy.getBoundingClientRect().width, 0);
      return { jump: Math.abs(continuation - first), coversViewport: remainingWidth >= innerWidth };
    });
    expect(seam.jump).toBeLessThan(1);
    expect(seam.coversViewport).toBe(true);
    await expect(track.locator('img[src$="/brands/qris.svg"]')).toHaveCount(4);
    await expect(track.locator('img[src$="/brands/bca.svg"]')).toHaveCount(4);
  });

  test("moves the ecosystem rows in opposite directions only while visible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const ecosystem = page.getByRole("img", { name: /^Mandiri, QRIS, BCA/ });
    const payments = ecosystem.locator('[data-logo-track="payments"]');
    const markets = ecosystem.locator('[data-logo-track="markets"]');
    await expect(payments).toHaveCSS("animation-play-state", "paused");
    await expect(markets).toHaveCSS("animation-play-state", "paused");
    await ecosystem.evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await expect(payments).toHaveCSS("animation-play-state", "running");
    await expect(markets).toHaveCSS("animation-play-state", "running");

    const getOffset = (track: typeof payments) =>
      track.evaluate((node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m41);
    const [left, right] = await Promise.all([getOffset(payments), getOffset(markets)]);
    await expect.poll(() => getOffset(payments)).toBeLessThan(left - 2);
    await expect.poll(() => getOffset(markets)).toBeGreaterThan(right + 2);
    const hub = ecosystem.locator('img[src*="ecosystem-hub.webp"]');
    await expect(hub).toHaveCSS("animation-name", /hub-pulse/);

    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect(payments).toHaveCSS("animation-play-state", "paused");
    await expect(markets).toHaveCSS("animation-play-state", "paused");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(payments).toHaveCSS("animation-name", "none");
    await expect(markets).toHaveCSS("animation-name", "none");
    await expect(hub).toHaveCSS("animation-name", "none");
  });

  test("reveals the Why Us section and sweeps the illustrative market needle", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const gauge = page.getByRole("img", { name: /Ilustrasi sentimen pasar AAPL/ });
    const panel = page.locator("[data-goldify-market-summary]");
    const needle = gauge.locator("[data-goldify-gauge-needle]");
    const rotation = () =>
      needle.evaluate((node) => new DOMMatrixReadOnly(getComputedStyle(node).transform).m11);
    const bounds = await panel.boundingBox();
    expect(bounds!.width / bounds!.height).toBeCloseTo(480 / 310, 2);
    await expect.poll(rotation).toBeLessThan(0.9);
    await expect(needle).toHaveCSS("transform-origin", "240px 295px");
    await gauge.scrollIntoViewIfNeeded();
    await expect.poll(rotation).toBeGreaterThan(0.999);
    await expect(page.getByText("Saldo Rupiah", { exact: true })).toBeVisible();
    await expect(page.getByText("Rute Likuiditas", { exact: true })).toBeVisible();
  });

  test("loads the reference artwork and local brand assets", async ({ page, request }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.setViewportSize({ width: 1440, height: 900 });
    const assets = [
      "hero-coin-a.webp",
      "hero-coin-b.webp",
      "closing-coin.webp",
      "brands/bca.svg",
      "ecosystem-hub.webp",
      "rocket-mascot.webp",
      "apple-mascot.webp",
      "issuer-mascot.webp",
      "market-mascot.webp",
      "footer-brand.svg",
    ];
    for (const asset of assets) {
      const image = page.locator(`img[src*="${asset}"]`).first();
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
    }
    const logos = await page
      .locator("img[src^='/landing/brands/']")
      .evaluateAll((images) => [...new Set(images.map((image) => image.getAttribute("src")!))]);
    expect(logos).toHaveLength(18);
    const collapsedLogos = await page
      .locator("[data-logo-track] > :first-child img")
      .evaluateAll((images) =>
        images
          .filter((image) => image.clientWidth < 10 || image.clientHeight < 10)
          .map((image) => image.getAttribute("src")),
      );
    expect(collapsedLogos).toEqual([]);
    for (const logo of logos) {
      const response = await request.get(logo);
      expect(response.ok(), logo).toBe(true);
      expect(response.headers()["content-type"], logo).toMatch(/^image\/(svg\+xml|png|webp)/);
    }
    const vector = await request.get("/landing/illustrations/gauge-needle.svg");
    expect(vector.ok()).toBe(true);
    expect(vector.headers()["content-type"]).toContain("image/svg+xml");
  });

  test("matches the desktop Why Us frame and reflows the market panel on smaller screens", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.setViewportSize({ width: 1440, height: 900 });
    const desktop = await page.locator("#tentang").evaluate((section) => {
      const panel = section.querySelector("[data-goldify-market-summary]")!.getBoundingClientRect();
      return [
        panel.left,
        panel.top - section.getBoundingClientRect().top,
        panel.width,
        panel.height,
      ];
    });
    expect(desktop[0] + desktop[2] / 2).toBeCloseTo(720, 0);
    expect(desktop[1]).toBeGreaterThan(150);
    expect(desktop[2] / desktop[3]).toBeCloseTo(480 / 310, 2);

    for (const width of [768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await page.locator("#tentang").evaluate((node) => {
        const panel = node.querySelector("[data-goldify-market-summary]")!.getBoundingClientRect();
        const firstCard = node.querySelector("article")!.getBoundingClientRect();
        return {
          panelBottom: panel.bottom,
          panelWidth: panel.width,
          firstCardTop: firstCard.top,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(layout.overflow).toBe(0);
      expect(layout.panelWidth).toBeGreaterThanOrEqual(Math.min(width - 32, 480));
      expect(layout.panelBottom).toBeLessThan(layout.firstCardTop);
    }
  });

  test("operates FAQ by keyboard and stores language", async ({ page }) => {
    await page.goto("/");
    const question = page.getByRole("button", { name: "Apa itu token saham?", exact: true });
    await question.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(/Token saham adalah aset digital/)).toBeVisible();
    await page.keyboard.press("Space");
    await expect(page.getByText(/Token saham adalah aset digital/)).toBeHidden();
    await page.getByRole("contentinfo").getByRole("combobox").click();
    await page.getByRole("option", { name: "English" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("24 hours in rupiah.");
  });

  test("aligns the brand, grouped footer links, and language picker across viewports", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    const nav = footer.getByRole("navigation", { name: "Navigasi footer" });
    await expect(nav.getByRole("heading")).toHaveCount(3);
    await expect(nav.getByRole("link", { name: "Pasar AAPL" })).toHaveAttribute(
      "href",
      "/stocks/aapl",
    );
    await expect(nav.getByRole("link", { name: "Edukasi" })).toHaveAttribute("href", "#edukasi");
    await expect(footer.getByRole("link", { name: "Lihat wawasan pasar" })).toHaveAttribute(
      "href",
      "#edukasi",
    );
    const language = footer.getByRole("combobox");
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const brand = (await footer.getByRole("link", { name: "1stocks" }).boundingBox())!;
      const title = (await footer.getByRole("heading", { level: 2 }).boundingBox())!;
      const navigation = (await nav.boundingBox())!;
      const picker = (await language.boundingBox())!;
      const copyright = (await footer.getByText(/©.*1stocks/).boundingBox())!;
      if (width > 680) {
        expect(Math.abs(title.x - navigation.x)).toBeLessThan(2);
      } else {
        expect(Math.abs(brand.x - navigation.x)).toBeLessThan(2);
      }
      expect(brand.x).toBeCloseTo(copyright.x, 0);
      expect(picker.x + picker.width).toBeLessThanOrEqual(width);
      expect(picker.y).toBeGreaterThan(navigation.y + navigation.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    }
  });

  test("animates CTA scale, card highlights, and both FAQ states", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const cta = page.locator('header a[href="#mulai"]');
    const canHover = await page.evaluate(() => matchMedia("(hover: hover)").matches);
    if (canHover) {
      await cta.hover();
      await expect(cta).toHaveCSS("scale", "1.025");
      const card = page.locator("#tentang article").first();
      await card.hover();
      await expect(card).toHaveCSS("border-top-color", "rgb(99, 126, 57)");
    }
    const question = page.getByRole("button", { name: "Apa itu token saham?", exact: true });
    const panel = page.locator("#faq [data-slot=accordion-content]").first();
    await question.press("Enter");
    await expect(question).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toHaveCSS("animation-name", /faq-open/);
    await question.press("Space");
    await expect(question).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toHaveCSS("animation-name", /faq-close/);
    await expect(panel).toBeHidden();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await question.press("Enter");
    await expect(panel).toHaveCSS("animation-name", "none");
    if (canHover) {
      await cta.hover();
      await expect(cta).toHaveCSS("scale", "none");
    }
  });

  test("updates the hero simulation without initiating a trade", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const preview = page.getByRole("region", { name: /Ilustrasi dashboard/ });
    const quotes = preview.getByRole("img", { name: /Grafik contoh/ });
    await expect(quotes).toHaveAttribute("data-chart-mode", "area");
    await preview.getByRole("combobox", { name: "Pilih saham contoh" }).click();
    await page.getByRole("option", { name: "TSLA (Tesla)" }).click();
    await expect(quotes).toHaveAccessibleName(/TSLA/);
    await preview.getByRole("button", { name: "Kandil" }).click();
    await expect(quotes).toHaveAttribute("data-chart-mode", "candle");
    await preview.getByRole("button", { name: "1 jam" }).click();
    await expect(quotes).toHaveAccessibleName(/1 jam/);
    await preview.getByRole("button", { name: "Ubah nominal" }).click();
    await expect(preview.getByText("Rp5.000.000")).toBeVisible();
    await preview.getByRole("button", { name: "Jual" }).click();
    await expect(preview.getByText("Estimasi saham dijual")).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test("connects the hero CTA to the existing sign-in handler", async ({ page, context }) => {
    await setFixtureSession(context, "signed-out");
    await page.goto("/");
    await waitForFixture(page, "signed-out");
    await page.getByRole("button", { name: "Masuk dengan Google" }).first().click();
    await expect(page.getByRole("alert").first()).toBeVisible();
  });

  test("aligns the closing CTA and connects both actions", async ({ page, context, baseURL }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await context.addCookies([{ url: baseURL!, name: "NEXT_LOCALE", value: "en" }]);
    await setFixtureSession(context, "signed-out");
    await page.goto("/");
    await waitForFixture(page, "signed-out");
    const cta = page.getByRole("region", { name: "A smarter way to explore U.S. stocks." });
    const heading = cta.getByRole("heading");
    const start = cta.getByRole("button", { name: "Get started today" });
    const features = cta.getByRole("link", { name: "View features" });
    await heading.scrollIntoViewIfNeeded();
    await expect(start).toBeEnabled();
    await expect(features).toHaveAttribute("href", "#fitur");
    const [section, title] = await Promise.all([cta.boundingBox(), heading.boundingBox()]);
    expect(title!.width).toBeLessThanOrEqual(600);
    expect(title!.x + title!.width / 2).toBeCloseTo(section!.x + section!.width / 2, 0);
    expect(title!.y - section!.y).toBeGreaterThan(80);
    await start.click();
    await expect(cta.getByRole("alert")).toBeVisible();
    await features.click();
    await expect(page).toHaveURL(/#fitur$/);
  });

  test("preserves the local calculator in the fees FAQ", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Berapa biayanya?" }).click();
    const calculator = page.locator("#estimate");
    await calculator.getByRole("button", { name: "Coba kalkulator dengan harga contoh" }).click();
    await calculator.getByLabel("Nominal rupiah").fill("100");
    await expect(calculator.getByRole("button", { name: "Tinjau estimasi" })).toBeDisabled();
    await calculator.getByRole("button", { name: "Rp100.000" }).click();
    await calculator.getByRole("button", { name: "Tinjau estimasi" }).click();
    await calculator.getByRole("button", { name: "Selesaikan pratinjau" }).click();
    await expect(calculator.getByText("Pratinjau selesai")).toBeVisible();
  });
});
