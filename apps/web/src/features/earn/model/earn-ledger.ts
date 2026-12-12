import { z } from "zod";
import { EARN_APY, MIN_EARN_UNITS } from "../earn.constants";

const positionSchema = z.object({
  principal: z.number().int().nonnegative(),
  accrued: z.number().nonnegative(),
  released: z.number().nonnegative(),
  since: z.number().nonnegative(),
});
const symbolSchema = z.string().regex(/^[A-Z0-9.-]+$/);
const activitySchema = z.object({
  id: z.string().min(1),
  mode: z.enum(["save", "withdraw"]),
  symbol: symbolSchema,
  units: z.number().int().positive(),
  timestamp: z.number().int().nonnegative(),
});
const ledgerSchema = z.object({
  autoInvest: z.boolean(),
  positions: z.record(symbolSchema, positionSchema),
  history: z.array(activitySchema).default([]),
});

type Position = z.infer<typeof positionSchema>;
export type EarnLedger = z.infer<typeof ledgerSchema>;
export type EarnStock = { symbol: string; name: string; price: number };
export type EarnMode = "save" | "withdraw";

export const emptyLedger: EarnLedger = { autoInvest: false, positions: {}, history: [] };
const emptyPosition: Position = { principal: 0, accrued: 0, released: 0, since: 0 };
const annualRate = EARN_APY / 100;
const yearMs = 365 * 24 * 60 * 60 * 1000;

export function readEarnLedger(raw: string): EarnLedger {
  if (!raw) return emptyLedger;
  try {
    const parsed = ledgerSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyLedger;
  } catch {
    return emptyLedger;
  }
}

function accruedAt(p: Position, autoInvest: boolean, now: number) {
  const years = Math.max(0, now - p.since) / yearMs;
  const growth = autoInvest
    ? (p.principal + p.accrued) * Math.expm1(12 * years * Math.log1p(annualRate / 12))
    : p.principal * annualRate * years;
  return p.accrued + growth;
}

export function earnBalance(ledger: EarnLedger, symbol: string, holding: number, now: number) {
  const p = ledger.positions[symbol] ?? emptyPosition;
  const accrued = accruedAt(p, ledger.autoInvest, now);

  return {
    available: Math.max(
      0,
      holding - p.principal + Math.floor(p.released + (ledger.autoInvest ? 0 : accrued)),
    ),
    deposited: p.principal + (ledger.autoInvest ? Math.floor(accrued) : 0),
    returns: p.released + accrued,
  };
}

export function applyEarnOrder(
  ledger: EarnLedger,
  order: Omit<z.infer<typeof activitySchema>, "timestamp"> & { autoInvest: boolean },
  holding: number,
  now: number,
): EarnLedger | null {
  const { id, symbol, mode, units } = order;
  if (ledger.history.some((entry) => entry.id === id)) return ledger;
  const autoInvest = mode === "withdraw" ? ledger.autoInvest : order.autoInvest;
  const balance = earnBalance(ledger, symbol, holding, now);
  const maximum = mode === "withdraw" ? balance.deposited : balance.available;
  // Allow users to empty a position with a residual balance below the deposit minimum.
  const minimum = mode === "withdraw" ? Math.min(maximum, MIN_EARN_UNITS) : MIN_EARN_UNITS;
  if (!Number.isSafeInteger(units) || units <= 0 || units < minimum || units > maximum) return null;

  const positions = { ...ledger.positions };
  for (const ticker of new Set([...Object.keys(positions), symbol])) {
    const previous = positions[ticker] ?? emptyPosition;
    let principal = previous.principal;
    let accrued = accruedAt(previous, ledger.autoInvest, now);
    let released = previous.released;
    if (ticker === symbol) {
      if (mode === "save") {
        principal += units;
      } else {
        const fromPrincipal = Math.min(principal, units);
        const fromRewards = units - fromPrincipal;
        principal -= fromPrincipal;
        accrued -= fromRewards;
        released += fromRewards;
      }
    }
    if (!autoInvest || principal === 0) {
      released += accrued;
      accrued = 0;
    }
    positions[ticker] = { principal, accrued, released, since: now };
  }
  return {
    autoInvest,
    positions,
    history: [{ id, symbol, mode, units, timestamp: now }, ...ledger.history],
  };
}

export function earnProjection(value: number, month: number, autoInvest: boolean) {
  const monthlyRate = annualRate / 12;
  return value * (autoInvest ? (1 + monthlyRate) ** month : 1 + monthlyRate * month);
}
