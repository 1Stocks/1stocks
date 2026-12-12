"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useReducer, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useMockDevnetWallet } from "@/features/account/model/use-mock-devnet-wallet";
import { useDisplayCurrency } from "@/features/settings/model/display-currency";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber, formatRupiah, formatUsd } from "@/lib/formatters";
import type { CurrencyCode } from "@/types/home.types";
import { EARN_DEMO_FX, EARN_SAMPLE_HOLDINGS, MIN_EARN_UNITS, SHARE_UNITS } from "./earn.constants";
import { earnBalance, type EarnMode, type EarnStock } from "./model/earn-ledger";
import { earnReducer } from "./model/earn-reducer";
import { earnAmountIssue, earnAmountSchema, earnAmountUnits } from "./model/earn-schema";
import { useEarnLedger } from "./model/use-earn-ledger";

export function useEarn(stocks: EarnStock[], mockDevnet: boolean, initialSymbol?: string) {
  const locale = useActiveLocale();
  const currency: CurrencyCode = useDisplayCurrency() === "usd" ? "USD" : "IDR";
  const { ledger, saveOrder, owner, scope, pending } = useEarnLedger(mockDevnet);
  const wallet = useMockDevnetWallet(owner);
  const isWalletLoading = pending || Boolean(owner && wallet.isPending);
  const [view, dispatch] = useReducer(earnReducer, {
    mode: "save",
    symbol: initialSymbol?.toUpperCase(),
  });
  const [now, setNow] = useState(0);
  const hasPositions = Object.values(ledger.positions).some((p) => p.principal > 0);

  useEffect(() => {
    if (!hasPositions) return;
    const update = () => setNow(Date.now());
    const frame = requestAnimationFrame(update);
    const interval = window.setInterval(update, 1000);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(interval);
    };
  }, [hasPositions]);

  const walletShares = wallet.data?.holdings.reduce((sum, holding) => sum + holding.shares, 0) ?? 0;
  const walletValue =
    wallet.data?.holdings.reduce((sum, holding) => sum + holding.valueIdrx, 0) ?? 0;
  const entries = stocks.map((item) => {
    const owned = owner
      ? item.symbol === "AAPL"
        ? walletShares
        : 0
      : (EARN_SAMPLE_HOLDINGS[item.symbol] ?? 0);
    const holding = Math.round(owned * SHARE_UNITS);
    return {
      ...item,
      price:
        item.symbol === "AAPL" && walletValue && walletShares
          ? walletValue / walletShares
          : item.price,
      holding,
      ...earnBalance(ledger, item.symbol, holding, now),
    };
  });
  const positions = entries.filter((entry) => entry.deposited > 0);
  const choices = entries.filter(
    (entry) => entry.holding > 0 || entry.available > 0 || entry.deposited > 0,
  );
  const selected =
    entries.find(({ symbol }) => symbol === view.symbol) ??
    positions[0] ??
    choices[0] ??
    entries[0];
  const { mode } = view;
  const review = view.review?.scope === scope ? view.review : undefined;
  const maximum = mode === "withdraw" ? selected.deposited : selected.available;
  const minimum = mode === "withdraw" ? Math.min(maximum, MIN_EARN_UNITS) : MIN_EARN_UNITS;
  const form = useForm({
    resolver: zodResolver(earnAmountSchema(minimum, maximum)),
    mode: "onChange",
    defaultValues: { amount: "" },
  });
  const rawAmount = useWatch({ control: form.control, name: "amount" });
  const units = earnAmountUnits(rawAmount);
  const amountError = rawAmount ? earnAmountIssue(units, minimum, maximum) : undefined;

  function select(symbol: string) {
    dispatch({
      type: "select",
      symbol,
      hasPosition: positions.some((position) => position.symbol === symbol),
    });
    form.reset();
  }

  function selectMode(next: EarnMode) {
    dispatch({ type: "mode", mode: next });
    form.reset();
  }

  function closeReview() {
    if (review?.phase === "processing") return;
    if (review?.phase === "done") form.reset();
    dispatch({ type: "close" });
  }

  async function confirm(autoInvest: boolean) {
    if (!review || (review.phase !== "review" && review.phase !== "error")) return;
    dispatch({ type: "phase", scope, phase: "processing", autoInvest });
    await new Promise<void>((resolve) => window.setTimeout(resolve, 450));
    const saved = await saveOrder({ ...review, autoInvest }, selected.holding);
    dispatch({ type: "phase", scope, phase: saved ? "done" : "error", autoInvest });
  }

  const number = (value: number, digits = 4) =>
    formatNumber(value, locale, { maximumFractionDigits: digits });
  const percent = (value: number) =>
    formatNumber(value / 100, locale, { style: "percent", minimumFractionDigits: 2 });
  const money = (value: number) =>
    currency === "USD" ? formatUsd(value / EARN_DEMO_FX, locale) : formatRupiah(value, locale);

  return {
    entries,
    positions,
    selected,
    choices,
    mode,
    review,
    autoInvest: ledger.autoInvest,
    currency,
    number,
    percent,
    money,
    total: positions.reduce((sum, p) => sum + (p.deposited / SHARE_UNITS) * p.price, 0),
    returns: entries.reduce((sum, p) => sum + (p.returns / SHARE_UNITS) * p.price, 0),
    maximum,
    minimum,
    units,
    amountError,
    amountInput: form.register("amount"),
    setAmount: (unitCount: number) => {
      const amount = unitCount / SHARE_UNITS;
      form.setValue(
        "amount",
        amount
          ? amount
              .toFixed(8)
              .replace(/\.?0+$/, "")
              .replace(".", locale === "id" ? "," : ".")
          : "",
      );
    },
    select,
    selectMode,
    openReview: form.handleSubmit(({ amount }) =>
      dispatch({
        type: "review",
        review: {
          id: crypto.randomUUID(),
          scope,
          symbol: selected.symbol,
          mode,
          units: amount,
          phase: "review",
          autoInvest: ledger.autoInvest,
        },
      }),
    ),
    closeReview,
    confirm,
    wallet: {
      sample: !owner,
      pending: isWalletLoading,
      error: Boolean(owner && wallet.isError),
      retry: wallet.refetch,
    },
  };
}

export type EarnPageState = ReturnType<typeof useEarn>;
