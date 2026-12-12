"use client";

import { useEffect, useState } from "react";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatNumber } from "@/lib/formatters";

export function DepositSuccessAmount({ amount }: { amount: number }) {
  const locale = useActiveLocale();
  const [animatedAmount, setAnimatedAmount] = useState(amount);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame: number;
    const start = performance.now();

    function animate(now: number) {
      const progress = Math.min(1, (now - start) / 650);
      setAnimatedAmount(Math.round(amount * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(animate);
    }

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [amount]);

  return (
    <p className="text-3xl font-semibold tabular-nums">
      <span className="sr-only">{formatNumber(amount, locale)} IDRX</span>
      <span data-deposit-success-amount aria-hidden>
        {formatNumber(animatedAmount, locale)} IDRX
      </span>
    </p>
  );
}
