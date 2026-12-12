"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useMockDevnetWallet } from "@/features/account/model/use-mock-devnet-wallet";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import { getHomeDashboard } from "@/services/home.service";
import { useWalletAssetHistory } from "./model/use-wallet-asset-history";
import type { CurrencyCode, DateRangePreset } from "@/types/home.types";

export function useHome(mockDevnet: boolean) {
  const session = useWalletSession();
  const owner = mockDevnet ? walletSolanaAddress(session) : undefined;
  const wallet = useMockDevnetWallet(owner);
  const [currency, setCurrency] = useState<CurrencyCode>("IDR");
  const [range, setRange] = useState<DateRangePreset>("30d");
  const [customFrom, setCustomFrom] = useState<string>("2026-11-16");
  const [customTo, setCustomTo] = useState<string>("2026-11-30");

  const query = useQuery({
    queryKey: [
      "home-dashboard",
      range,
      range === "custom" ? customFrom : null,
      range === "custom" ? customTo : null,
    ],
    queryFn: ({ signal }) =>
      getHomeDashboard({
        range,
        from: range === "custom" ? customFrom : undefined,
        to: range === "custom" ? customTo : undefined,
        signal,
      }),
  });

  function applyCustomRange(from: string, to: string) {
    setCustomFrom(from);
    setCustomTo(to);
    setRange("custom");
  }

  function selectPresetRange(preset: Exclude<DateRangePreset, "custom">) {
    setRange(preset);
  }

  const snapshot = wallet.data;
  const balance = Number(snapshot?.balanceAtomic ?? "0") / 100;
  const stockValue = snapshot?.holdings.reduce((sum, { valueIdrx }) => sum + valueIdrx, 0) ?? 0;
  const shares = snapshot?.holdings.reduce((sum, { shares }) => sum + shares, 0) ?? 0;
  const history = useWalletAssetHistory({
    owner,
    observedAt: wallet.dataUpdatedAt,
    total: balance + stockValue,
    fx: query.data?.usdToIdrRate ?? 0,
    range,
    from: customFrom,
    to: customTo,
  });
  const data =
    mockDevnet && query.data
      ? {
          ...query.data,
          isEmptyAccount: !balance && !shares,
          totalAssetsIdr: balance + stockValue,
          rupiahBalanceIdr: balance,
          stockValueIdr: stockValue,
          sharesHeld: shares,
          history,
          recentActivity: [],
          pnlIdr: 0,
          pnlPct: 0,
        }
      : query.data;
  return {
    ...query,
    data,
    walletOwner: owner,
    walletPending:
      mockDevnet &&
      (session.status === "loading" ||
        (session.status === "signed-in" && session.wallet.status === "loading") ||
        Boolean(owner && wallet.isPending)),
    walletError: Boolean(owner && wallet.isError),
    retryWallet: wallet.refetch,
    currency,
    setCurrency,
    range,
    customFrom,
    customTo,
    selectPresetRange,
    applyCustomRange,
  };
}
