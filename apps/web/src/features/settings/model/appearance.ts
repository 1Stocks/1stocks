export const displayCurrencies = ["idr", "usd"] as const;

export type DisplayCurrency = (typeof displayCurrencies)[number];

export const defaultDisplayCurrency: DisplayCurrency = "idr";

export function isDisplayCurrency(value: string): value is DisplayCurrency {
  return displayCurrencies.some((currency) => currency === value);
}
