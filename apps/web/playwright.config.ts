import { defineConfig, devices } from "@playwright/test";
import { baseURL, port } from "./e2e/constants";

const serverEnv = {
  ...process.env,
  NEXT_PUBLIC_E2E_FIXTURES: "1",
  NEXT_PUBLIC_MOCK_LIVE_ACTIVITY: "1",
  MOCK_LIVE_ACTIVITY: "1",
  MOCK_LIVE_ACTIVITY_INTERVAL_MS: "500",
  NEXT_PUBLIC_PRIVY_APP_ID: "",
  NEXT_PUBLIC_PRIVY_CLIENT_ID: "",
  LIFI_QUOTE_FROM_ADDRESS: "",
  LIFI_API_KEY: "",
  OPENAI_API_KEY: "",
  NEWSLETTER_SIGNUP_URL: "",
  SOLANA_DEVNET_RPC_URL: "",
  SOLANA_MOCK_DEVNET: "false",
  MULTICHAIN_QUOTE_PREVIEW: "",
  SOLANA_DEMO_TOKEN_REGISTRY: "",
  // Public placeholder so the demo page can show the signed-out gate.
  // The transfer form is never mounted, so this address is not sent to an RPC.
  SOLANA_DEMO_TOKEN_MINT: "11111111111111111111111111111111",
};

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    locale: "id-ID",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], locale: "id-ID" },
    },
    {
      name: "mobile-safari",
      use: { ...devices["iPhone 13"], locale: "id-ID" },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- --hostname 127.0.0.1 --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    env: serverEnv,
  },
});
