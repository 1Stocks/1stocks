import { randomUUID } from "node:crypto";
import type { TradeSide } from "@1stocks/shared";
import { assessIssuers } from "./assessment";
import {
  applyLedgerCommand,
  ledgerStatus,
  QUOTE_TTL_MS,
  SETTLEMENT_MS,
  type Ledger,
  type LedgerCommand,
} from "./ledger";
import { readMockValue, signMockValue } from "./ledger-store";
import { mockQuoteProvider, priceBuy, priceSell } from "./quote-provider";
import type { MockOrderReceipt } from "@/types/mock-trading.types";

type Ticket = { owner: string; order: LedgerCommand };

function signQuote(order: LedgerCommand, ledger: Ledger, secret: string) {
  return `mock.${signMockValue<Ticket>({ owner: ledger.id, order }, secret, "quote")}`;
}

function signBuyOffer(
  offer: ReturnType<typeof priceBuy>[number],
  amountAtomic: number,
  expiresAt: number,
  ledger: Ledger,
  secret: string,
) {
  const order = {
    id: randomUUID(),
    type: "buy",
    token: offer.token,
    tokenAtomic: offer.tokenAtomic,
    amountAtomic,
    feeAtomic: offer.feeAtomic,
    shares: offer.shares,
    expiresAt,
  } as const;
  return { ...offer, quoteId: signQuote(order, ledger, secret) };
}

export function mockBuyQuotes(
  amountAtomic: string,
  ledger: Ledger,
  secret: string,
  now = Date.now(),
) {
  const amount = Number(amountAtomic);
  const market = mockQuoteProvider.market(new Date(now));
  const priced = priceBuy(market, amount);
  const scoring = assessIssuers(priced);
  const expiresAt = now + QUOTE_TTL_MS;
  const offers = priced.map((offer) => signBuyOffer(offer, amount, expiresAt, ledger, secret));
  return { offers, scoring, fetchedAt: now, expiresAt };
}

export function mockSellQuote(shares: string, ledger: Ledger, secret: string, now = Date.now()) {
  const sale = priceSell(mockQuoteProvider.market(new Date(now)), ledger, Number(shares));
  if (!sale) return undefined;
  const expiresAt = now + QUOTE_TTL_MS;
  const command = { ...sale, id: randomUUID(), type: "sell", expiresAt } as const;
  return { ...sale, quoteId: signQuote(command, ledger, secret), expiresAt };
}

export function executeMockQuote(
  ledger: Ledger,
  secret: string,
  quoteId: string,
  side: TradeSide,
  now = Date.now(),
) {
  const ticket =
    quoteId.startsWith("mock.") && readMockValue<Ticket>(quoteId.slice(5), secret, "quote");
  if (!ticket || ticket.owner !== ledger.id || ticket.order.type !== side) {
    return { ok: false, code: "INVALID_QUOTE" } as const;
  }
  const order = ticket.order;
  const result = applyLedgerCommand(ledger, order, now);
  if (!result.ok) return result;
  if (order.type === "buy" && result.ledger !== ledger) {
    const updated = priceBuy(mockQuoteProvider.market(new Date(now)), order.amountAtomic).find(
      ({ token }) => token === order.token,
    );
    if (updated && updated.tokenAtomic !== order.tokenAtomic) {
      const expiresAt = now + QUOTE_TTL_MS;
      return {
        ok: false,
        code: "QUOTE_CHANGED",
        requotePct: (order.shares / updated.shares - 1) * 100,
        quote: {
          ...signBuyOffer(updated, order.amountAtomic, expiresAt, ledger, secret),
          fetchedAt: now,
          expiresAt,
        },
      } as const;
    }
  }
  const { entry } = result;
  const receipt: MockOrderReceipt = {
    id: entry.id,
    state: ledgerStatus(entry, now),
    settlesInMs: Math.max(0, entry.createdAt + SETTLEMENT_MS - now),
    shares: "shares" in entry ? entry.shares : 0,
  };
  return { ok: true, ledger: result.ledger, receipt } as const;
}
