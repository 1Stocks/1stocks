import { fetchJson } from "@/lib/http-client";
import type {
  MockDeposit,
  MockDepositBank,
  MockDepositMethod,
  MockDepositSettlement,
} from "@/types/mock-deposit.types";
import endpoint from "./endpoint.constant";

async function request<T>(body: object, accessToken?: string | null): Promise<T> {
  const post = () =>
    fetchJson<T>(`${endpoint.MOCK_TRADING}/deposits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      timeoutMs: 20_000,
      body: JSON.stringify(body),
    });
  return accessToken ? post() : (navigator.locks?.request("1stocks-mock-ledger", post) ?? post());
}

export function createMockDeposit(
  input: {
    amountIdr: number;
    method: MockDepositMethod;
    bank?: MockDepositBank;
    owner?: string;
  },
  accessToken?: string | null,
) {
  return request<MockDeposit>({ action: "create", ...input }, accessToken);
}

export function confirmMockDeposit(ticket: string, signed?: string, accessToken?: string | null) {
  return request<MockDepositSettlement>({ action: "confirm", ticket, signed }, accessToken);
}
