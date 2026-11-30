"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { BackLink } from "@/components/common/back-link";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  backHref,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  backHref?: string;
  className?: string;
}) {
  const t = useTranslations("common");
  return (
    <header className={cn("flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="grid min-w-0 gap-1">
        {backHref ? <BackLink href={backHref}>{t("back")}</BackLink> : null}
        {eyebrow ? (
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? (
          <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
