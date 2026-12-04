import { fetchJson } from "@/lib/http-client";
import type { NotificationsResponse } from "@/types/notifications.types";
import endpoint from "./endpoint.constant";

export async function getNotifications(signal?: AbortSignal) {
  return fetchJson<NotificationsResponse>(endpoint.NOTIFICATIONS, {
    signal,
    cache: "no-store",
    timeoutMs: 8_000,
  });
}

export async function markNotificationsRead(ids?: string[]) {
  return fetchJson<NotificationsResponse>(endpoint.NOTIFICATIONS, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
    timeoutMs: 8_000,
  });
}
