import type { ReactNode } from "react";
import { ResponsiveDialog } from "@/components/common/responsive-dialog";
import { Button } from "@/components/ui/button";

const cardClass =
  "grid h-auto w-full grid-cols-[minmax(0,1fr)_auto] items-center justify-start gap-3 rounded-xl border border-border-card bg-card p-3 text-left whitespace-normal hover:bg-secondary md:flex md:gap-8";

export function ActivityCard({
  label,
  dialogTitle,
  dialogDescription,
  leading,
  title,
  subtitle,
  trailing,
  inline,
  children,
}: {
  label: string;
  dialogTitle: ReactNode;
  dialogDescription?: ReactNode;
  leading: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing: ReactNode;
  inline?: ReactNode;
  children: ReactNode;
}) {
  return (
    <ResponsiveDialog
      title={dialogTitle}
      description={dialogDescription}
      trigger={
        <Button type="button" variant="ghost" className={cardClass} aria-label={label}>
          <span className="flex min-w-0 items-center gap-3 text-start md:flex-1">
            {leading}
            <span className="grid min-w-0 flex-1 gap-0.5">
              {title}
              {subtitle}
            </span>
          </span>
          <span className="shrink-0 text-end">{trailing}</span>
          {inline}
        </Button>
      }
    >
      {children}
    </ResponsiveDialog>
  );
}

export function TokenMark({ initial }: { initial: string }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-mono text-sm font-semibold">
      {initial}
    </span>
  );
}

export function InlineStat({ label, value }: { label: string; value: string }) {
  return (
    <span className="grid shrink-0 gap-0.5 text-end">
      <span className="text-[11px] font-semibold tracking-[0.69px] text-muted-foreground uppercase">
        {label}
      </span>
      <span className="font-mono text-[13.5px] leading-5 tabular-nums">{value}</span>
    </span>
  );
}

export function ActivityDetail({
  label,
  value,
  tone,
}: {
  label: string;
  value: ReactNode;
  tone?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={`text-right font-mono tabular-nums ${tone ?? ""}`}>{value}</dd>
    </div>
  );
}
