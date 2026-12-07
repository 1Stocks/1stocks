import { fetchJson } from "@/lib/http-client";
import type { DateRangePreset, HomeDashboardData } from "@/types/home.types";
import endpoint from "./endpoint.constant";

export async function getHomeDashboard({
  range = "30d",
  from,
  to,
  signal,
}: {
  range?: DateRangePreset;
  from?: string;
  to?: string;
  signal?: AbortSignal;
}) {
  const params = new URLSearchParams({ range });
  if (from) params.set("from", from);
  if (to) params.set("to", to);

  return fetchJson<HomeDashboardData>(`${endpoint.HOME}?${params}`, {
    signal,
    cache: "no-store",
    timeoutMs: 8_000,
  });
}
