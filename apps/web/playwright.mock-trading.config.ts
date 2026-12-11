import { defineConfig } from "@playwright/test";
import config from "./playwright.config";

const port = Number(process.env.E2E_PORT ?? 3105);
const baseURL = `http://127.0.0.1:${port}`;
const server = Array.isArray(config.webServer) ? config.webServer[0] : config.webServer;

export default defineConfig({
  ...config,
  testMatch: "mock-trading.e2e.ts",
  use: { ...config.use, baseURL },
  webServer: {
    ...server,
    command: `npm exec -- next dev --hostname 127.0.0.1 --port ${port}`,
    url: undefined,
    wait: { stdout: /Ready in/ },
    reuseExistingServer: false,
    env: {
      ...server?.env,
      MOCK_TRADING: "true",
      NEXT_PUBLIC_MOCK_TRADING: "true",
    },
  },
});
