const EXCHANGE_LOGOS: Record<string, string> = {
  NASDAQ: "/exchanges/nasdaq.svg",
  NYSE: "/exchanges/nyse.svg",
};

export function exchangeLogo(code: string) {
  return EXCHANGE_LOGOS[code.trim().toUpperCase()] ?? null;
}
