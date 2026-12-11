import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { IssuerToken } from "@1stocks/shared";
import { seedLedger, type Ledger } from "./ledger";

const COOKIE_LIMIT = 3_500;

export interface LedgerStore {
  load(value: string | undefined): Ledger | undefined;
  save(ledger: Ledger): string;
}

type Purpose = "ledger" | "quote" | "devnet-order" | "mock-deposit";

export function signMockValue<T>(value: T, secret: string, purpose: Purpose) {
  const body = Buffer.from(JSON.stringify(value)).toString("base64url");
  const mac = createHmac("sha256", secret)
    .update(purpose)
    .update(".")
    .update(body)
    .digest("base64url");
  return `${body}.${mac}`;
}

export function readMockValue<T>(value: string, secret: string, purpose: Purpose) {
  if (value.length > COOKIE_LIMIT || !/^[\w-]+\.[\w-]{43}$/.test(value)) return undefined;
  const [body, signature] = value.split(".");
  const mac = createHmac("sha256", secret).update(purpose).update(".").update(body).digest();
  const provided = Buffer.from(signature, "base64url");
  if (provided.length !== mac.length || !timingSafeEqual(mac, provided)) return undefined;
  return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
}

export class MemoryStore implements LedgerStore {
  private ledgers = new Map<string, Ledger>();

  load(value: string | undefined) {
    return value ? this.ledgers.get(value) : undefined;
  }

  save(ledger: Ledger) {
    this.ledgers.set(ledger.id, ledger);
    return ledger.id;
  }

  delete(value: string | undefined) {
    if (value) this.ledgers.delete(value);
  }
}

// Short keys on the wire leave room for the signature and cookie attributes.
type StoredLedger = {
  i: string;
  b: number;
  p: Ledger["positions"];
  h: StoredEntry[];
};

type StoredEntry = [
  id: string,
  createdAt: number,
  expiresAt: number,
  type: Ledger["history"][number]["type"],
  amountAtomic: number,
  details?:
    | { t: IssuerToken; n: number; s: number; f: number }
    | { s: number; f: number; l: Partial<Record<IssuerToken, number>> },
];

export class CookieStore implements LedgerStore {
  constructor(private secret: string) {}

  load(value: string | undefined): Ledger | undefined {
    if (!value) return undefined;
    const stored = readMockValue<StoredLedger>(value, this.secret, "ledger");
    if (!stored) return undefined;
    return {
      id: stored.i,
      balanceAtomic: stored.b,
      positions: stored.p,
      history: stored.h.map(([id, createdAt, expiresAt, type, amountAtomic, details]) => {
        const entry = { id, createdAt, expiresAt, amountAtomic };
        if (type === "buy" && details && "t" in details) {
          return {
            ...entry,
            type,
            token: details.t,
            tokenAtomic: details.n,
            shares: details.s,
            feeAtomic: details.f,
          };
        }
        if (type === "sell" && details && "l" in details) {
          return { ...entry, type, shares: details.s, feeAtomic: details.f, lots: details.l };
        }
        if (type === "deposit" || type === "withdraw") return { ...entry, type };
        throw new Error("Invalid mock ledger entry");
      }),
    };
  }

  save(ledger: Ledger) {
    const cookie = signMockValue<StoredLedger>(
      {
        i: ledger.id,
        b: ledger.balanceAtomic,
        p: ledger.positions,
        h: ledger.history.map((entry) => {
          const row: StoredEntry = [
            entry.id,
            entry.createdAt,
            entry.expiresAt,
            entry.type,
            entry.amountAtomic,
          ];
          if (entry.type === "buy") {
            row.push({ t: entry.token, n: entry.tokenAtomic, s: entry.shares, f: entry.feeAtomic });
          }
          if (entry.type === "sell")
            row.push({ s: entry.shares, f: entry.feeAtomic, l: entry.lots });
          return row;
        }),
      },
      this.secret,
      "ledger",
    );
    if (cookie.length > COOKIE_LIMIT) throw new Error("Mock ledger exceeds cookie capacity");
    return cookie;
  }
}

const runtime = globalThis as typeof globalThis & {
  mockLedgerRuntime?: { memory: MemoryStore; secret: string };
};

export function openLedger(value: string | undefined, reset = false) {
  const local = (runtime.mockLedgerRuntime ??= {
    memory: new MemoryStore(),
    secret: randomBytes(32).toString("base64url"),
  });
  const onVercel = process.env.VERCEL !== undefined;
  const secret = process.env.MOCK_LEDGER_SECRET || (onVercel ? undefined : local.secret);
  if (!secret) return undefined;
  const store = onVercel ? new CookieStore(secret) : local.memory;
  if (reset && !onVercel) local.memory.delete(value);
  const existing = reset ? undefined : store.load(value);
  return { ledger: existing ?? seedLedger(), store, secret, isNew: !existing };
}
