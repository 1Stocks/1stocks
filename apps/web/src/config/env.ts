import { z } from "zod";

function optional(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export const isProduction = process.env.NODE_ENV === "production";

export const publicEnv = z
  .object({
    NEXT_PUBLIC_PRIVY_APP_ID: z.string().optional(),
    NEXT_PUBLIC_PRIVY_CLIENT_ID: z.string().optional(),
  })
  .parse({
    NEXT_PUBLIC_PRIVY_APP_ID: optional(process.env.NEXT_PUBLIC_PRIVY_APP_ID),
    NEXT_PUBLIC_PRIVY_CLIENT_ID: optional(process.env.NEXT_PUBLIC_PRIVY_CLIENT_ID),
  });

const serverSchema = z.object({
  LIFI_QUOTE_FROM_ADDRESS: z.string().optional(),
  LIFI_API_KEY: z.string().optional(),
  MULTICHAIN_QUOTE_PREVIEW: z.string().optional(),
  // TODO(cleanup): drop the old name
  APPLE_MULTICHAIN_QUOTE_PREVIEW: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_ISSUER_MODEL: z.string().optional(),
  SOLANA_DEVNET_RPC_URL: z.string().url().optional(),
  SOLANA_DEMO_TOKEN_MINT: z.string().optional(),
  SOLANA_DEMO_TOKEN_REGISTRY: z.string().optional(),
});

/** Server only. Throws if called in the browser. */
export function getServerEnv() {
  if (typeof window !== "undefined") throw new Error("getServerEnv() must only run on the server");
  return serverSchema.parse({
    LIFI_QUOTE_FROM_ADDRESS: optional(process.env.LIFI_QUOTE_FROM_ADDRESS),
    LIFI_API_KEY: optional(process.env.LIFI_API_KEY),
    MULTICHAIN_QUOTE_PREVIEW: process.env.MULTICHAIN_QUOTE_PREVIEW,
    APPLE_MULTICHAIN_QUOTE_PREVIEW: process.env.APPLE_MULTICHAIN_QUOTE_PREVIEW,
    OPENAI_API_KEY: optional(process.env.OPENAI_API_KEY),
    OPENAI_ISSUER_MODEL: optional(process.env.OPENAI_ISSUER_MODEL),
    SOLANA_DEVNET_RPC_URL: optional(process.env.SOLANA_DEVNET_RPC_URL),
    SOLANA_DEMO_TOKEN_MINT: optional(process.env.SOLANA_DEMO_TOKEN_MINT),
    SOLANA_DEMO_TOKEN_REGISTRY: process.env.SOLANA_DEMO_TOKEN_REGISTRY,
  });
}
