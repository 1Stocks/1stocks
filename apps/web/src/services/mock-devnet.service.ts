import { fetchJson } from "@/lib/http-client";
import type {
  MockDevnetHistoryEntry,
  MockDevnetSubmission,
  MockDevnetWallet,
} from "@/types/mock-devnet.types";
import endpoint from "./endpoint.constant";

export function requestMockDevnetWallet(owner: string, signal?: AbortSignal) {
  const query = new URLSearchParams({ owner });
  return fetchJson<MockDevnetWallet>(`${endpoint.MOCK_TRADING}/devnet/wallet?${query}`, {
    cache: "no-store",
    signal,
  });
}

export function requestMockDevnetHistory(owner: string, signal: AbortSignal) {
  const query = new URLSearchParams({ owner });
  return fetchJson<MockDevnetHistoryEntry[]>(`${endpoint.MOCK_TRADING}/devnet/history?${query}`, {
    cache: "no-store",
    signal,
  });
}

export function requestDevnetSigner(owner: string, token: string, signal: AbortSignal) {
  const query = new URLSearchParams({ owner });
  return fetchJson<{ authorized: boolean }>(`${endpoint.MOCK_TRADING}/devnet/signer?${query}`, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
}

function orderRequest<T>(
  data: { quoteId: string; transaction?: string },
  signal: AbortSignal,
  token?: string,
) {
  return fetchJson<T>(`${endpoint.MOCK_TRADING}/devnet/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(data),
    timeoutMs: 30_000,
    signal,
  });
}

export function prepareMockDevnetOrder(quoteId: string, signal: AbortSignal) {
  return orderRequest<{ transaction: string }>({ quoteId }, signal);
}

export function submitMockDevnetOrder(quoteId: string, transaction: string, signal: AbortSignal) {
  return orderRequest<MockDevnetSubmission>({ quoteId, transaction }, signal);
}

export function submitDelegatedDevnetOrder(quoteId: string, token: string, signal: AbortSignal) {
  return orderRequest<MockDevnetSubmission>({ quoteId }, signal, token);
}
