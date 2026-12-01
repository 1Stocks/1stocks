import "server-only";
import { findSupportedStock, type SupportedSymbol } from "@1stocks/asset-catalog/supported-stocks";
import { createStockQuoteService, isSolanaPublicAddress } from "@1stocks/core";

const services = new Map<SupportedSymbol, ReturnType<typeof createStockQuoteService>>();

export function stockQuoteService(symbol: string) {
  const stock = findSupportedStock(symbol);
  if (!stock) return undefined;
  const existing = services.get(stock.symbol);
  if (existing) return existing;
  const fromAddress = process.env.LIFI_QUOTE_FROM_ADDRESS?.trim() ?? "";
  if (!isSolanaPublicAddress(fromAddress)) return undefined;
  // TODO(cleanup): drop the old name
  const multichainPreview =
    (process.env.MULTICHAIN_QUOTE_PREVIEW ?? process.env.APPLE_MULTICHAIN_QUOTE_PREVIEW) === "true";
  const service = createStockQuoteService({
    symbol: stock.symbol,
    fromAddress,
    apiKey: process.env.LIFI_API_KEY?.trim(),
    multichainPreview,
  });
  services.set(stock.symbol, service);
  return service;
}
