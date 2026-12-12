import type { Locale } from "@/i18n/config";
import { parseAmount } from "./buy-schema";

export type TradeSide = "buy" | "sell";
export type TradeUnit = "idr" | "shares";

export type TradeIssue =
  | "empty"
  | "invalid"
  | "below-minimum"
  | "insufficient-balance"
  | "no-holdings"
  | "exceeds-holdings"
  | "exceeds-single-issuer"
  | "not-tradable"
  | "market-closed"
  | "account-restricted";

export type TradeContext = {
  side: TradeSide;
  unit: TradeUnit;
  rawAmount: string;
  locale: Locale;
  tradable: boolean;
  marketOpen: boolean;
  accountRestricted: boolean;
  minOrderIdr: number;
  balanceIdr: number;
  holdingsShares: string;
  maxSellShares?: string;
  priceIdr: number | null;
};

export type TradeDraft = {
  issue: TradeIssue | null;
  idr: number | null;
  shares: string | null;
  shortfallIdr: number | null;
};

const SHARE_SCALE = 8;

export function parseShares(input: string, locale: Locale): string | null {
  const value = input.trim();
  if (!value) return null;
  const group = locale === "id" ? "." : ",";
  const decimal = locale === "id" ? "," : ".";
  const withoutGroups = value.includes(group) ? value.replaceAll(group, "") : value;
  const normalized = withoutGroups.includes(decimal)
    ? withoutGroups.replace(decimal, ".")
    : withoutGroups;
  if (!/^\d{1,9}(?:\.\d{1,8})?$/.test(normalized)) return null;
  const [wholeRaw, fractionRaw = ""] = normalized.split(".");
  if (wholeRaw.length > 1 && wholeRaw.startsWith("0")) return null;
  const fraction = fractionRaw.replace(/0+$/, "");
  const whole = wholeRaw.replace(/^0+(?=\d)/, "");
  if (whole === "0" && fraction === "") return null;
  return fraction ? `${whole}.${fraction}` : whole;
}

function sharesToMicro(shares: string): bigint | null {
  if (!/^\d+(?:\.\d{1,8})?$/.test(shares)) return null;
  const [whole, fraction = ""] = shares.split(".");
  const digits = (fraction + "0".repeat(SHARE_SCALE)).slice(0, SHARE_SCALE);
  const micro = BigInt(whole) * 10n ** BigInt(SHARE_SCALE) + BigInt(digits || "0");
  return micro > 0n ? micro : null;
}

function microToShares(micro: bigint): string {
  const scale = 10n ** BigInt(SHARE_SCALE);
  const whole = micro / scale;
  const fraction = (micro % scale).toString().padStart(SHARE_SCALE, "0").replace(/0+$/, "");
  return fraction ? `${whole.toString()}.${fraction}` : whole.toString();
}

export function sharesToIdr(
  shares: string,
  priceIdr: number,
  rounding: "nearest" | "down" = "nearest",
): number | null {
  if (!Number.isInteger(priceIdr) || priceIdr <= 0) return null;
  const micro = sharesToMicro(shares);
  if (micro === null) return null;
  const scale = 10n ** BigInt(SHARE_SCALE);
  const idr = (micro * BigInt(priceIdr) + (rounding === "nearest" ? scale / 2n : 0n)) / scale;
  if (idr <= 0n || idr > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return Number(idr);
}

export function idrToShares(idr: number, priceIdr: number): string | null {
  if (!Number.isInteger(idr) || !Number.isInteger(priceIdr) || idr <= 0 || priceIdr <= 0)
    return null;
  const micro =
    (BigInt(idr) * 10n ** BigInt(SHARE_SCALE) + BigInt(priceIdr) / 2n) / BigInt(priceIdr);
  if (micro <= 0n) return null;
  return microToShares(micro);
}

function holdingsMicro(shares: string): bigint {
  return sharesToMicro(shares) ?? 0n;
}

export function assessTrade(context: TradeContext): TradeDraft {
  const empty: TradeDraft = { issue: "empty", idr: null, shares: null, shortfallIdr: null };
  if (context.accountRestricted && context.side === "buy") {
    return { ...empty, issue: "account-restricted" };
  }
  if (!context.tradable) return { ...empty, issue: "not-tradable" };

  const owned = holdingsMicro(context.holdingsShares);
  if (context.side === "sell" && owned === 0n) return { ...empty, issue: "no-holdings" };

  const raw = context.rawAmount.trim();
  if (!raw || raw === "0") return empty;

  const price = context.priceIdr;
  let idr: number | null = null;
  let shares: string | null = null;
  if (context.unit === "idr") {
    const parsed = parseAmount(raw);
    idr = parsed ? Number(parsed) : null;
    if (parsed && !Number.isSafeInteger(idr)) idr = null;
    shares = idr !== null && price !== null ? idrToShares(idr, price) : null;
  } else {
    shares = parseShares(raw, context.locale);
    idr = shares !== null && price !== null ? sharesToIdr(shares, price) : null;
  }

  if (idr === null || shares === null) return { ...empty, issue: "invalid" };
  if (idr < context.minOrderIdr) return { issue: "below-minimum", idr, shares, shortfallIdr: null };

  const requested = sharesToMicro(shares) ?? 0n;
  if (context.side === "sell" && requested > owned) {
    return { issue: "exceeds-holdings", idr, shares, shortfallIdr: null };
  }
  if (
    context.side === "sell" &&
    context.maxSellShares !== undefined &&
    requested > holdingsMicro(context.maxSellShares)
  ) {
    return { issue: "exceeds-single-issuer", idr, shares, shortfallIdr: null };
  }
  if (context.side === "buy" && idr > context.balanceIdr) {
    return {
      issue: "insufficient-balance",
      idr,
      shares,
      shortfallIdr: idr - context.balanceIdr,
    };
  }
  return { issue: null, idr, shares, shortfallIdr: null };
}

export function sliderMax(context: TradeContext): { unit: TradeUnit; amount: number } | null {
  const price = context.priceIdr;
  if (price === null || price <= 0) return null;
  if (context.side === "buy") {
    const balance = Math.floor(context.balanceIdr);
    if (balance <= 0) return { unit: "idr", amount: 0 };
    return context.unit === "idr"
      ? { unit: "idr", amount: balance }
      : { unit: "shares", amount: balance / price };
  }
  const limit = context.maxSellShares ?? context.holdingsShares;
  const owned = holdingsMicro(limit);
  if (owned === 0n) return { unit: context.unit, amount: 0 };
  if (context.unit === "shares") {
    return { unit: "shares", amount: Number(owned) / 10 ** SHARE_SCALE };
  }
  const value = sharesToIdr(limit, price, "down");
  return { unit: "idr", amount: value ?? 0 };
}

export function amountForPercent(percent: number, context: TradeContext): string {
  const max = sliderMax(context);
  if (!max || max.amount <= 0 || percent <= 0) return "";
  const ratio = Math.min(100, Math.max(0, percent)) / 100;
  if (context.unit === "idr") return String(Math.max(1, Math.round(max.amount * ratio)));
  const micro = BigInt(Math.round(max.amount * ratio * 10 ** SHARE_SCALE));
  return micro > 0n ? microToShares(micro) : "";
}

export function percentForAmount(context: TradeContext): number {
  const max = sliderMax(context);
  const draft = assessTrade({
    ...context,
    marketOpen: true,
    accountRestricted: false,
    tradable: true,
  });
  if (!max || max.amount <= 0 || draft.idr === null) return 0;
  const current = context.unit === "idr" ? draft.idr : Number(draft.shares);
  if (!Number.isFinite(current) || current <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((current / max.amount) * 100)));
}
