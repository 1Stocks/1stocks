import { useQuery } from "@tanstack/react-query";
import { getSolanaBalance } from "./account-service";

export function useSolanaBalance(address: string) {
  return useQuery({
    queryKey: ["solana-balance", address],
    queryFn: ({ signal }) => getSolanaBalance(address, signal),
  });
}
