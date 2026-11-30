import type { IssuerProfile } from "./quotes";
import type { BuyToken } from "./tokens";

export const issuerProfiles = {
  AAPLx: {
    documentUrl: "https://assets.backed.fi/products/apple-xstock",
  },
  AAPLon: {
    documentUrl: "https://app.ondo.finance/assets/aaplon",
  },
} as const satisfies Record<BuyToken, IssuerProfile>;
