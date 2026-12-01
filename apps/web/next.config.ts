import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { resolve } from "node:path";

const config: NextConfig = {
  // Next 16 writes apps/web/AGENTS.md on `next dev` unless this is off.
  agentRules: false,
  transpilePackages: ["@1stocks/core", "@1stocks/shared", "@1stocks/asset-catalog"],
  turbopack: { root: resolve(__dirname, "../..") },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
export default withNextIntl(config);
