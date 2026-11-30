import "server-only";
import { findSupportedStock, type SupportedSymbol } from "@1stocks/asset-catalog/supported-stocks";
import { createStockQuoteService, isSolanaPublicAddress } from "@1stocks/core";
import { getServerEnv } from "@/config/env";

const services = new Map<SupportedSymbol, ReturnType<typeof createStockQuoteService>>();

export function stockQuoteService(symbol: string) {
  const stock = findSupportedStock(symbol);
  if (!stock) return undefined;
  const existing = services.get(stock.symbol);
  if (existing) return existing;
  const env = getServerEnv();
  const fromAddress = env.LIFI_QUOTE_FROM_ADDRESS ?? "";
  if (!isSolanaPublicAddress(fromAddress)) return undefined;
  // TODO(cleanup): drop the old name
  const multichainPreview =
    (env.MULTICHAIN_QUOTE_PREVIEW ?? env.APPLE_MULTICHAIN_QUOTE_PREVIEW) === "true";
  const service = createStockQuoteService({
    symbol: stock.symbol,
    fromAddress,
    apiKey: env.LIFI_API_KEY,
    multichainPreview,
  });
  services.set(stock.symbol, service);
  return service;
}
