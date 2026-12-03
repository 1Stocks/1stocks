import { useQuery } from "@tanstack/react-query";
import { getOfficialHoldings } from "@/services/portfolio.service";

export function usePortfolio(symbol: string, address: string) {
  return useQuery({
    queryKey: ["official-holdings", symbol, address],
    queryFn: ({ signal }) => getOfficialHoldings(symbol, address, signal),
  });
}

export const useOfficialHoldings = usePortfolio;
