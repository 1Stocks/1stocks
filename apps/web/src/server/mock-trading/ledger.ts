import { randomUUID } from "node:crypto";
import type { IssuerToken } from "@1stocks/shared";
import { tradingOverlay } from "@/features/buy-stock/model/mocks/trading-profile.mock";

export const MIN_BUY_ATOMIC = 5_000_000;
export const TOKEN_SCALE = 100_000_000;
export const QUOTE_TTL_MS = 30_000;
export const SETTLEMENT_MS = 2_600;
const HISTORY_LIMIT = 10;

type Cash = { type: "deposit" | "withdraw"; amountAtomic: number };
type Buy = {
  type: "buy";
  token: IssuerToken;
  amountAtomic: number;
  tokenAtomic: number;
  shares: number;
  feeAtomic: number;
};
type Sale = {
  type: "sell";
  amountAtomic: number;
  shares: number;
  feeAtomic: number;
  lots: Partial<Record<IssuerToken, number>>;
};

type CommandKey = { id: string; expiresAt: number };
export type LedgerCommand = (Cash | Buy | Sale) & CommandKey;
export type LedgerEntry = LedgerCommand & { createdAt: number };
type Position = { tokenAtomic: number; costAtomic: number };

export type Ledger = {
  id: string;
  balanceAtomic: number;
  positions: Partial<Record<IssuerToken, Position>>;
  history: LedgerEntry[];
};

export function seedLedger(): Ledger {
  return {
    id: randomUUID(),
    balanceAtomic: (tradingOverlay("AAPL")?.balanceIdr ?? 0) * 100,
    positions: {},
    history: [],
  };
}

export type LedgerError = "INVALID_AMOUNT" | "INSUFFICIENT_BALANCE" | "QUOTE_EXPIRED" | "BUSY";

type LedgerResult =
  { ok: true; ledger: Ledger; entry: LedgerEntry } | { ok: false; code: LedgerError };

export function applyLedgerCommand(
  ledger: Ledger,
  command: LedgerCommand,
  now = Date.now(),
): LedgerResult {
  const previous = ledger.history.find((entry) => entry.id === command.id);
  if (previous) return { ok: true, ledger, entry: previous };
  if (
    !Number.isSafeInteger(command.expiresAt) ||
    command.expiresAt <= now ||
    command.expiresAt > now + QUOTE_TTL_MS
  ) {
    return { ok: false, code: "QUOTE_EXPIRED" };
  }
  if (
    !/^[\w-]{1,36}$/.test(command.id) ||
    !Number.isSafeInteger(command.amountAtomic) ||
    command.amountAtomic < 0
  ) {
    return { ok: false, code: "INVALID_AMOUNT" };
  }
  if (
    (command.type === "buy" && command.amountAtomic < MIN_BUY_ATOMIC) ||
    ((command.type === "deposit" || command.type === "withdraw") && command.amountAtomic === 0)
  ) {
    return { ok: false, code: "INVALID_AMOUNT" };
  }
  // Keep every id that a still-valid command could retry, even with bounded cookie history.
  if (
    ledger.history.length === HISTORY_LIMIT &&
    ledger.history[HISTORY_LIMIT - 1].expiresAt > now
  ) {
    return { ok: false, code: "BUSY" };
  }
  const debits = command.type === "buy" || command.type === "withdraw";
  const balanceAtomic = ledger.balanceAtomic + (debits ? -1 : 1) * command.amountAtomic;
  if (balanceAtomic < 0) return { ok: false, code: "INSUFFICIENT_BALANCE" };
  if (!Number.isSafeInteger(balanceAtomic)) return { ok: false, code: "INVALID_AMOUNT" };

  const positions = { ...ledger.positions };
  if (command.type === "buy") {
    const current = positions[command.token] ?? { tokenAtomic: 0, costAtomic: 0 };
    const tokenAtomic = current.tokenAtomic + command.tokenAtomic;
    const costAtomic = current.costAtomic + command.amountAtomic;
    if (
      !Number.isSafeInteger(command.tokenAtomic) ||
      command.tokenAtomic <= 0 ||
      !Number.isSafeInteger(tokenAtomic) ||
      !Number.isSafeInteger(costAtomic)
    ) {
      return { ok: false, code: "INVALID_AMOUNT" };
    }
    positions[command.token] = { tokenAtomic, costAtomic };
  }
  if (command.type === "sell") {
    for (const [token, units] of Object.entries(command.lots) as [IssuerToken, number][]) {
      const position = positions[token];
      if (!Number.isSafeInteger(units) || units <= 0 || !position || position.tokenAtomic < units) {
        return { ok: false, code: "INSUFFICIENT_BALANCE" };
      }
      const tokenAtomic = position.tokenAtomic - units;
      const previousUnits = BigInt(position.tokenAtomic);
      const costAtomic = Number(
        (BigInt(position.costAtomic) * BigInt(tokenAtomic) + previousUnits / 2n) / previousUnits,
      );
      if (tokenAtomic === 0) delete positions[token];
      else positions[token] = { tokenAtomic, costAtomic };
    }
  }

  const entry = { ...command, createdAt: now };
  return {
    ok: true,
    ledger: {
      ...ledger,
      balanceAtomic,
      positions,
      history: [entry, ...ledger.history].slice(0, HISTORY_LIMIT),
    },
    entry,
  };
}

export function mint(ledger: Ledger, order: Omit<Cash, "type"> & CommandKey, now?: number) {
  return applyLedgerCommand(ledger, { ...order, type: "deposit" }, now);
}

export function burn(ledger: Ledger, order: Omit<Cash, "type"> & CommandKey, now?: number) {
  return applyLedgerCommand(ledger, { ...order, type: "withdraw" }, now);
}

export function ledgerStatus(entry: LedgerEntry, now = Date.now()): "pending" | "filled" {
  return now - entry.createdAt < SETTLEMENT_MS ? "pending" : "filled";
}
