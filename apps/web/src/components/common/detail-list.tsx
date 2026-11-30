import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function DetailList({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("grid gap-3 text-sm", className)}>{children}</dl>;
}

export function DetailRow({
  label,
  value,
  hint,
  mono = false,
  align = "start",
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  mono?: boolean;
  align?: "start" | "end";
}) {
  return (
    <div className={cn("grid gap-1", align === "end" && "text-end")}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn(mono && "font-mono tabular-nums")}>
        {value}
        {hint ? (
          <span className="mt-1 block font-sans text-xs font-normal text-muted-foreground">
            {hint}
          </span>
        ) : null}
      </dd>
    </div>
  );
}
