import type { NextConfig } from "next";
import { resolve } from "node:path";

const config: NextConfig = {
  // Next 16 writes apps/web/AGENTS.md on `next dev` unless this is off.
  agentRules: false,
  transpilePackages: ["@1stocks/core", "@1stocks/shared", "@1stocks/asset-catalog"],
  turbopack: { root: resolve(__dirname, "../..") },
  async redirects() {
    return [
      { source: "/beranda", destination: "/home", permanent: true },
      { source: "/pasar", destination: "/markets", permanent: true },
      { source: "/portofolio", destination: "/portfolio", permanent: true },
      { source: "/riwayat", destination: "/history", permanent: true },
      { source: "/bantuan", destination: "/help", permanent: true },
      { source: "/pengaturan", destination: "/settings", permanent: true },
      { source: "/pengaturan/keamanan", destination: "/settings/security", permanent: true },
      { source: "/saham/apple", destination: "/stocks/aapl", permanent: true },
      { source: "/saham/:assetId", destination: "/markets/:assetId", permanent: true },
    ];
  },
};

export default config;
