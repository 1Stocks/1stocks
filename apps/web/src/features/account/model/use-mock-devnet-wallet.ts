"use client";

import { useQuery } from "@tanstack/react-query";
import { requestMockDevnetWallet } from "@/services/mock-devnet.service";

export function useMockDevnetWallet(owner?: string) {
  return useQuery({
    queryKey: ["mock-devnet-wallet", owner],
    queryFn: ({ signal }) => requestMockDevnetWallet(owner!, signal),
    enabled: Boolean(owner),
  });
}
