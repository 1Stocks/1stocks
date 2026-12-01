import { useQuery } from "@tanstack/react-query";
import { getOfficialHoldings } from "./portfolio-service";

export function useOfficialHoldings(symbol: string, address: string) {
  return useQuery({
    queryKey: ["official-holdings", symbol, address],
    queryFn: ({ signal }) => getOfficialHoldings(symbol, address, signal),
  });
}
