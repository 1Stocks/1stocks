import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Design System page canvas. */
function DsPage({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-neutral-200 text-foreground">
      <div className="flex w-full flex-col">{children}</div>
    </main>
  );
}

/**
 * Grey section shell (`color palet`, `text style`) — outer #444, inner max 1440, header gap 12px.
 */
function DsPanelSection({
  eyebrow,
  title,
  titleClassName,
  description,
  children,
  className,
}: {
  eyebrow: string;
  title: string;
  titleClassName?: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("bg-neutral-700 px-10 pt-[7.5rem] pb-20 md:px-20", className)}>
      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-10">
        <header className="flex max-w-[49rem] flex-col gap-3">
          <p className="text-[11px] font-semibold text-primary-hover">{eyebrow}</p>
          <h1
            className={cn(
              "text-[44px] font-semibold tracking-normal text-neutral-100",
              titleClassName,
            )}
          >
            {title}
          </h1>
          <p className="text-base text-neutral-400">{description}</p>
        </header>
        {children}
      </div>
    </section>
  );
}

/** Black `Components` section — 80px padding, blocks spaced ~56px. */
function DsComponentsCanvas({ children }: { children: ReactNode }) {
  return (
    <section className="bg-black px-10 py-20 md:px-20">
      <div className="mx-auto flex w-full max-w-[120rem] flex-col gap-14">{children}</div>
    </section>
  );
}

/** `Header: ComponentName` — 22px title, 4px gap, optional 13px subtitle. */
function DsComponentBlock({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <article className="flex flex-col gap-6">
      <header className="flex max-w-[40rem] flex-col gap-1">
        <h2 className="text-[22px] leading-8 font-semibold text-foreground">{title}</h2>
        {subtitle ? (
          <p className="text-[13px] leading-[18px] text-muted-foreground">{subtitle}</p>
        ) : null}
      </header>
      {children}
    </article>
  );
}

/** Component-set container frame (`card` or `obsidian` hover showcase). */
function DsSurfaceFrame({
  tone = "card",
  children,
  className,
}: {
  tone?: "card" | "obsidian";
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-fit max-w-full flex-wrap items-start gap-6 border border-border",
        tone === "card" ? "rounded-xl bg-card p-5" : "rounded-2xl bg-background p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Horizontal variant matrix with ~60px gap between controls. */
function DsVariantRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-[3.75rem] gap-y-4", className)}>
      {children}
    </div>
  );
}

export {
  DsComponentBlock,
  DsComponentsCanvas,
  DsPage,
  DsPanelSection,
  DsSurfaceFrame,
  DsVariantRow,
};
