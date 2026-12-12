"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { PrivySessionProvider } from "@/features/account/session-provider";
import { hydrateDisplayCurrency } from "@/features/settings/model/display-currency";

export function Providers({
  children,
  ...options
}: {
  children: ReactNode;
  preferEmbedded?: boolean;
  devnetConsent?: { signerId: string; policyId: string };
}) {
  useEffect(() => {
    hydrateDisplayCurrency();
  }, []);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <PrivySessionProvider {...options}>{children}</PrivySessionProvider>
      <Toaster />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
