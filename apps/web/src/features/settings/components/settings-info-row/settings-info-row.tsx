import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const rowClass =
  "flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4";
const valueClass = "min-w-0 text-sm break-words sm:text-end";

export function SettingsInfoRow({
  label,
  value,
  action,
  labelClassName,
}: {
  label: ReactNode;
  value: ReactNode;
  action?: ReactNode;
  labelClassName?: string;
}) {
  return (
    <div className={rowClass}>
      <div className={cn("min-w-0 text-sm text-muted-foreground", labelClassName)}>{label}</div>
      <div className="flex min-w-0 flex-col gap-2 sm:items-end">
        <div className={valueClass}>{value}</div>
        {action}
      </div>
    </div>
  );
}

export function SettingsDefinitionRow({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className={rowClass}>
      <dt className="min-w-0 text-sm text-muted-foreground">{label}</dt>
      <dd className={valueClass}>{value}</dd>
    </div>
  );
}
