import { useTranslations } from "next-intl";
import type { ComplianceCheck } from "@/features/settings/model/profile-compliance";
import { cn } from "@/lib/utils";

const checkMark = {
  pass: "✓",
  warn: "!",
  fail: "×",
} as const;

const checkCircle = {
  pass: "border-primary bg-primary/15 text-primary",
  warn: "border-warning bg-warning/15 text-warning",
  fail: "border-destructive bg-destructive/15 text-destructive",
} as const;

export function UsPersonCheck({ check }: { check: ComplianceCheck }) {
  const t = useTranslations("settings.profile");

  return (
    <div className="flex items-center gap-4 rounded-lg bg-secondary px-4 py-3">
      <span
        className={cn(
          "flex size-[30px] shrink-0 items-center justify-center rounded-full border text-xs font-bold",
          checkCircle[check.tone],
        )}
        aria-hidden
      >
        {checkMark[check.tone]}
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {t(`checks.${check.id}`)}
        </p>
        <p className="text-sm">{t(`details.${check.detail}`)}</p>
      </div>
    </div>
  );
}
