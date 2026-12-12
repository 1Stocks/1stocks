"use client";

import { useState } from "react";
import { demoAmounts, demoSides, demoStocks } from "./dashboard-preview.constants";

export function useDashboardPreview() {
  const [symbol, setSymbol] = useState<string>(demoStocks[0].symbol);
  const [side, setSide] = useState<(typeof demoSides)[number]>("buy");
  const [amount, setAmount] = useState<number>(demoAmounts[0]);

  const stock = demoStocks.find((item) => item.symbol === symbol) ?? demoStocks[0];
  const variation = demoStocks.indexOf(stock);

  function changeAmount() {
    setAmount((current) => (current === demoAmounts[0] ? demoAmounts[1] : demoAmounts[0]));
  }

  return { stock, variation, setSymbol, side, setSide, amount, changeAmount };
}
