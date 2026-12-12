import "server-only";

import snapshot from "@/mocks/market-catalog-snapshot.json";
import { EARN_DEMO_FX } from "../earn.constants";
import type { EarnStock } from "./earn-ledger";

export const earnStocks: EarnStock[] = [...snapshot]
  .sort((a, b) => b.cap - a.cap)
  .map(({ symbol, name, usd }) => ({ symbol, name, price: usd * EARN_DEMO_FX }));
