import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { resolve } from "node:path";
import { scenarioRoutes } from "./src/features/simulation/model/scenario-routes";
import scenarios from "./src/features/simulation/model/scenarios.json";

const e2eFixturesEnabled = process.env.NEXT_PUBLIC_E2E_FIXTURES === "1";

const config: NextConfig = {
  // Next 16 writes apps/web/AGENTS.md on `next dev` unless this is off.
  agentRules: false,
  async rewrites() {
    return {
      beforeFiles: [...Object.entries(scenarioRoutes), ["welcome", "/"] as const].map(
        ([key, path]) => {
          const ids = scenarios[key as keyof typeof scenarios].states.map((_, index) => index);
          return {
            source: key === "stock" ? "/stocks/:symbol" : path,
            destination: `/simulasi/${key}/:scenarioIndex`,
            has: [
              { type: "query" as const, key: "state", value: `(?<scenarioIndex>${ids.join("|")})` },
            ],
          };
        },
      ),
      afterFiles: [],
      fallback: [],
    };
  },
  transpilePackages: ["@1stocks/core", "@1stocks/shared", "@1stocks/asset-catalog"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "xstocks-metadata.backed.fi",
        pathname: "/logos/tokens/**",
      },
    ],
  },
  turbopack: {
    root: resolve(__dirname, "../.."),
    // E2E builds swap in the fixture session. Production keeps the live provider
    // and never compiles the files under e2e/.
    resolveAlias: e2eFixturesEnabled
      ? {
          "@/features/account/session-provider": "./e2e/fixtures/app/session-provider.tsx",
        }
      : {},
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
export default withNextIntl(config);
