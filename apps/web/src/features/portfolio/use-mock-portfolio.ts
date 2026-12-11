"use client";

import { useQuery } from "@tanstack/react-query";
import { requestMockPortfolio } from "@/services/mock-trading.service";

export function useMockPortfolio(enabled = true) {
  return useQuery({
    queryKey: ["mock-portfolio"],
    enabled,
    queryFn: ({ signal }) => requestMockPortfolio(signal),
    refetchInterval: ({ state }) =>
      state.data?.history.some(({ status }) => status === "pending") ? 1_500 : false,
  });
}
