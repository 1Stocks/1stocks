"use client";

import { useTranslations } from "next-intl";
import { Progress, ProgressLabel } from "@/components/ui/progress";

export function Stepper({ steps, current }: { steps: readonly string[]; current: number }) {
  const t = useTranslations("common");
  const total = steps.length;
  const safeCurrent = Math.min(Math.max(current, 0), total);
  const value = total === 0 ? 0 : (safeCurrent / total) * 100;

  return (
    <div className="grid gap-3">
      <Progress value={value}>
        <ProgressLabel>{t("stepStatus", { current: safeCurrent, total })}</ProgressLabel>
      </Progress>
      <ol className="grid list-decimal gap-1 pl-5 text-sm">
        {steps.map((step, index) => {
          const position = index + 1;
          const active = position === safeCurrent;
          return (
            <li
              key={`${position}-${step}`}
              aria-current={active ? "step" : undefined}
              className={active ? "font-medium" : "text-muted-foreground"}
            >
              {step}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
