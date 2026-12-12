import type { Page } from "@playwright/test";
import { supportedStockPath } from "./constants";
import { chooseHundredThousand, mockQuotes, quoteFixture, viewEstimate } from "./fixtures/quotes";
import { setFixtureSession, waitForFixture } from "./fixtures/session";
import { expect, test } from "./fixtures/test";

async function openSignedInComparison(page: Page, prepareQuotes = mockQuotes) {
  await prepareQuotes(page);
  await page.goto(supportedStockPath);
  await waitForFixture(page, "signed-in");
  await chooseHundredThousand(page);
  await viewEstimate(page);
  await expect(
    page.getByRole("heading", { level: 1, name: "Bandingkan token Apple" }),
  ).toBeVisible();
}

const analysisBody = {
  status: "OK",
  model: "fixture-model",
  points: [
    {
      text: "Fixture explanation compares the two quoted products.",
      evidence: ["eligibility", "terms-AAPLon"],
    },
  ],
  issuerSources: [
    {
      id: "terms-AAPLon",
      token: "AAPLon",
      source: "https://app.ondo.finance/assets/aaplon",
      reviewedAt: "2026-12-08",
    },
  ],
  freshness: [
    {
      id: "eligibility",
      fetchedAt: "2026-12-03T00:00:00.000Z",
      expiresAt: "2026-12-03T00:10:00.000Z",
    },
  ],
};

test.describe("issuer analysis", () => {
  test("keeps analysis behind sign-in and does not call the model", async ({ page }) => {
    let analysisCalls = 0;
    await page.route("**/api/analysis/**", (route) => {
      analysisCalls += 1;
      return route.abort();
    });
    await mockQuotes(page);
    await page.goto(supportedStockPath);
    await chooseHundredThousand(page);
    await viewEstimate(page);

    await expect(
      page.getByText(
        "Analisis AI tersedia setelah masuk. Kuotasi tetap bisa dibandingkan dalam mode tamu.",
      ),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Minta analisis AI" })).toHaveCount(0);
    expect(analysisCalls).toBe(0);
  });

  test("renders a mocked explanation for a fixture session", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    await page.route("**/api/analysis/**", async (route) => {
      expect(route.request().headers().authorization).toBe("Bearer e2e-fixture-token");
      expect(route.request().postDataJSON()).toMatchObject({
        input: { amountAtomic: "10000000" },
        quotes: expect.arrayContaining([expect.objectContaining({ quoteId: "fixture-primary" })]),
      });
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(analysisBody),
      });
    });
    await openSignedInComparison(page);
    await expect(
      page.getByText("Fixture explanation compares the two quoted products."),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Dokumen AAPLon · ditinjau 2026-12-08" }),
    ).toHaveAttribute("href", "https://app.ondo.finance/assets/aaplon");
    await expect(page.getByText(/fixture-model/)).toBeVisible();
  });

  test("requests and labels AI analysis for signed demo quotes", async ({ page }) => {
    await setFixtureSession(page.context(), "signed-in");
    const demoText = "Simulasi ini memakai biaya dan pemeriksaan token demo.";
    await page.route("**/api/analysis/**", async (route) => {
      expect(route.request().postDataJSON()).toMatchObject({
        source: "mock",
        cluster: "solana-devnet",
        analysisProof: "demo-proof",
      });
      await route.fulfill({
        json: {
          status: "OK",
          model: "fixture-model",
          points: [{ text: demoText, evidence: [] }],
          freshness: [],
        },
      });
    });

    await openSignedInComparison(page, async (browser) => {
      await browser.route("**/api/quotes/**", (route) =>
        route.fulfill({
          json: {
            ...quoteFixture("100000"),
            source: "mock",
            cluster: "solana-devnet",
            side: "buy",
            analysisProof: "demo-proof",
          },
        }),
      );
    });
    const analysis = page.getByLabel("Analisis AI demo", { exact: true });
    await expect(analysis.getByText(demoText)).toBeVisible();
    await expect(analysis.getByText("OpenAI fixture-model · Data simulasi")).toBeVisible();
  });

  test("shows session, rate-limit, and unavailable states from mocked responses", async ({
    page,
  }) => {
    await setFixtureSession(page.context(), "signed-in");
    const responses = [
      { status: 401, body: { status: "UNAUTHORIZED" }, text: "Sesi masuk perlu diperbarui." },
      { status: 429, body: { status: "RATE_LIMITED" }, text: "Batas analisis tercapai." },
      { status: 503, body: { status: "NOT_CONFIGURED" }, text: "Analisis AI belum tersedia." },
    ];
    let index = 0;
    await page.route("**/api/analysis/**", async (route) => {
      const next = responses[index] ?? responses[responses.length - 1];
      index += 1;
      await route.fulfill({
        status: next.status,
        contentType: "application/json",
        body: JSON.stringify(next.body),
      });
    });

    await openSignedInComparison(page);
    for (const response of responses) {
      if (response !== responses[0]) {
        await page.getByRole("button", { name: /Minta analisis AI|Perbarui analisis/ }).click();
      }
      await expect(page.getByText(response.text)).toBeVisible();
    }
  });

  test("analysis endpoint is not configured without credentials", async ({ request }) => {
    const response = await request.post("/api/analysis/AAPL?amountIdrx=100000");
    expect(response.status()).toBe(503);
    expect(await response.json()).toEqual({ status: "NOT_CONFIGURED" });
  });
});
