import "server-only";

import { randomUUID } from "node:crypto";
import { address, getBase64EncodedWireTransaction, isAddress } from "@solana/kit";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createPrivyIdentityVerifier } from "@/server/privy-session";
import {
  assertMockDevnet,
  mockDevnetAssets,
  mockDevnetEnabled,
  mockDevnetRpc,
  rpcOptions,
} from "@/server/mock-trading/devnet-config";
import {
  depositWireTransaction,
  submitDepositTransaction,
  type DepositTransaction,
} from "@/server/mock-trading/devnet-deposit";
import { mint, QUOTE_TTL_MS } from "@/server/mock-trading/ledger";
import { readMockValue, signMockValue } from "@/server/mock-trading/ledger-store";
import { mockLedgerSession, mockResponse, mockTradingEnabled } from "@/server/mock-trading/session";
import {
  maxMockDeposit,
  minMockDeposit,
  mockDepositBanks,
  mockDepositMethods,
  type MockDeposit,
} from "@/types/mock-deposit.types";

import {
  delegatedDevnetEnabled,
  DevnetSignerError,
  signDevnetForUser,
} from "@/server/privy-devnet-signer";

export const runtime = "nodejs";

const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID || "";
const verifyIdentity = /^[a-z0-9]{25}$/i.test(appId) ? createPrivyIdentityVerifier(appId) : null;

const requestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    amountIdr: z.number().int().min(minMockDeposit).max(maxMockDeposit),
    method: z.enum(mockDepositMethods),
    bank: z.enum(mockDepositBanks).optional(),
    owner: z.string().refine(isAddress).transform(address).optional(),
  }),
  z.object({
    action: z.literal("confirm"),
    ticket: z.string().max(2048),
    signed: z.string().max(2048).optional(),
  }),
]);

type Ticket = Omit<MockDeposit, "ticket" | "transaction"> & {
  ledgerId?: string;
  userId?: string;
  devnet?: DepositTransaction;
};
let budget = { started: 0, issued: 0 };

export async function POST(request: NextRequest) {
  const devnet = mockDevnetEnabled();
  if (!devnet && !mockTradingEnabled()) return mockResponse({ code: "NOT_FOUND" }, 404);
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return mockResponse({ code: "FORBIDDEN" }, 403);
  }
  const result = requestSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) return mockResponse({ code: "INVALID_AMOUNT" }, 400);
  const input = result.data;
  const session = devnet ? undefined : mockLedgerSession(request);
  const secret = devnet ? process.env.SOLANA_MOCK_MINT_AUTHORITY_KEYPAIR : session?.secret;
  const assets = devnet ? mockDevnetAssets() : undefined;

  if (!secret || (devnet && (!assets || !verifyIdentity))) {
    return mockResponse({ code: "NOT_CONFIGURED" }, 503);
  }
  const auth = devnet ? await verifyIdentity?.(request.headers.get("authorization")) : undefined;
  if (auth === "AUTH_UNAVAILABLE") return mockResponse({ code: auth }, 503);
  const userId = typeof auth === "object" ? auth.userId : undefined;
  if (devnet && !userId) return mockResponse({ code: "UNAUTHORIZED" }, 401);

  try {
    if (input.action === "create") {
      if (
        (input.method === "va" && !input.bank) ||
        (devnet && (!input.owner || input.owner === assets?.operator))
      ) {
        return mockResponse({ code: "INVALID_AMOUNT" }, 400);
      }
      const id = randomUUID();
      let details: DepositTransaction | undefined;
      if (assets && input.owner) {
        const now = Date.now();
        if (now - budget.started >= 60_000) budget = { started: now, issued: 0 };
        if (budget.issued >= 12) return mockResponse({ code: "RATE_LIMITED" }, 429);
        budget.issued++;
        await assertMockDevnet();
        const { value } = await mockDevnetRpc
          .getLatestBlockhash({ commitment: "confirmed" })
          .send(rpcOptions());
        details = {
          id,
          amountIdr: input.amountIdr,
          idrx: assets.idrx,
          operator: assets.operator,
          owner: input.owner,
          blockhash: value.blockhash,
          lastValidBlockHeight: String(value.lastValidBlockHeight),
        };
      }
      const expiresAt = Date.now() + (details ? 45_000 : QUOTE_TTL_MS);
      const draft = {
        id,
        amountIdr: input.amountIdr,
        method: input.method,
        bank: input.method === "va" ? input.bank : undefined,
        expiresAt,
        owner: details?.owner,
      };
      const ticket: Ticket = { ...draft, ledgerId: session?.ledger.id, userId, devnet: details };
      return mockResponse(
        {
          ...draft,
          ticket: signMockValue(ticket, secret, "mock-deposit"),
          transaction: details
            ? getBase64EncodedWireTransaction(await depositWireTransaction(details))
            : undefined,
        } satisfies MockDeposit,
        200,
        session,
      );
    }

    const ticket = readMockValue<Ticket>(input.ticket, secret, "mock-deposit");
    if (!ticket) return mockResponse({ code: "INVALID_DEPOSIT" }, 409);
    if (ticket.devnet) {
      const delegated = delegatedDevnetEnabled();
      if (!devnet || delegated === Boolean(input.signed))
        return mockResponse({ code: "INVALID_SIGNATURE" }, 400);
      if (ticket.userId !== userId) return mockResponse({ code: "UNAUTHORIZED" }, 401);
      if (Date.now() >= ticket.expiresAt) return mockResponse({ code: "DEPOSIT_EXPIRED" }, 409);
      if (
        !assets ||
        ticket.devnet.idrx !== assets.idrx ||
        ticket.devnet.operator !== assets.operator ||
        ticket.devnet.amountIdr < minMockDeposit ||
        ticket.devnet.amountIdr > maxMockDeposit
      ) {
        return mockResponse({ code: "INVALID_SIGNATURE" }, 400);
      }
      const signed =
        input.signed ??
        (await signDevnetForUser({
          authorization: request.headers.get("authorization"),
          owner: ticket.devnet.owner,
          transaction: getBase64EncodedWireTransaction(await depositWireTransaction(ticket.devnet)),
          expiresAt: ticket.expiresAt,
        }));
      const receipt = await submitDepositTransaction(
        ticket.devnet,
        signed,
        secret,
        ticket.expiresAt,
      );
      return "code" in receipt
        ? mockResponse(receipt, receipt.code === "INVALID_SIGNATURE" ? 400 : 409)
        : mockResponse(receipt);
    }
    if (!session || session.ledger.id !== ticket.ledgerId) {
      return mockResponse({ code: "INVALID_DEPOSIT" }, 409);
    }
    const credited = mint(session.ledger, {
      id: ticket.id,
      amountAtomic: ticket.amountIdr * 100,
      expiresAt: ticket.expiresAt,
    });
    return credited.ok
      ? mockResponse({ status: "credited" }, 200, session, credited.ledger)
      : mockResponse(
          { code: credited.code === "QUOTE_EXPIRED" ? "DEPOSIT_EXPIRED" : credited.code },
          409,
        );
  } catch (error) {
    if (error instanceof DevnetSignerError)
      return mockResponse(
        { code: error.code },
        error.code === "UNAUTHORIZED" ? 401 : error.code === "SIGNER_REQUIRED" ? 403 : 503,
      );
    return mockResponse({ code: "DEPOSIT_UNAVAILABLE" }, 503);
  }
}
