"use client";

import { useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

type LocaleCode = "ID" | "EN";

const LOCALE_OPTIONS: { code: LocaleCode; label: string }[] = [
  { code: "ID", label: "Bahasa Indonesia" },
  { code: "EN", label: "English" },
];

export function InteractiveLanguageSwitcher() {
  const [lang, setLang] = useState<LocaleCode>("ID");
  const [open, setOpen] = useState(true);

  return (
    <div className="relative flex flex-col items-start gap-1.5">
      <Button
        type="button"
        variant="secondary"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className="h-[29px] gap-2 rounded-full border-input bg-card px-3 text-xs font-medium text-foreground hover:border-primary/60 hover:bg-secondary"
      >
        <Globe className="size-3.5 text-muted-foreground" />
        <span>{lang}</span>
        <ChevronDown
          className={cn("size-3 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </Button>

      {open ? (
        <div
          role="listbox"
          aria-label="Language"
          className="flex w-[180px] flex-col gap-1 rounded-xl border border-input bg-card p-1.5 shadow-lg"
        >
          {LOCALE_OPTIONS.map((option) => {
            const active = option.code === lang;
            return (
              <Button
                key={option.code}
                type="button"
                variant="ghost"
                shape="default"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLang(option.code);
                  setOpen(false);
                }}
                className={cn(
                  "h-8 w-full justify-between rounded-lg px-2.5 text-xs font-normal",
                  active
                    ? "bg-secondary font-medium text-foreground hover:bg-secondary"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <span>{option.label}</span>
                {active ? <Check className="size-3.5 text-primary" /> : null}
              </Button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

const NEUTRAL_TABS = ["Semua", "Beli", "Jual"] as const;
const SIDE_TABS = ["Beli", "Jual"] as const;

export function InteractiveSegmentedControl() {
  const [neutralTab, setNeutralTab] = useState<(typeof NEUTRAL_TABS)[number]>("Semua");
  const [sideTab, setSideTab] = useState<(typeof SIDE_TABS)[number]>("Beli");

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div
        role="tablist"
        aria-label="Filter transaksi"
        className="inline-flex h-10 items-center gap-1 rounded-[10px] border border-border bg-black p-1"
      >
        {NEUTRAL_TABS.map((tab) => {
          const active = neutralTab === tab;
          return (
            <Button
              key={tab}
              type="button"
              variant="ghost"
              shape="default"
              role="tab"
              aria-selected={active}
              onClick={() => setNeutralTab(tab)}
              className={cn(
                "h-[30px] rounded-[7px] px-4 text-xs font-normal",
                active
                  ? "bg-secondary font-medium text-foreground hover:bg-secondary"
                  : "text-muted-foreground hover:bg-transparent hover:text-foreground",
              )}
            >
              {tab}
            </Button>
          );
        })}
      </div>

      <div
        role="tablist"
        aria-label="Arah order"
        className="inline-flex h-10 items-center gap-1 rounded-[10px] border border-border bg-black p-1"
      >
        {SIDE_TABS.map((tab) => {
          const active = sideTab === tab;
          const activeClass =
            tab === "Beli"
              ? "bg-primary font-semibold text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
              : "bg-destructive font-semibold text-primary-foreground hover:bg-destructive/90 hover:text-primary-foreground";
          return (
            <Button
              key={tab}
              type="button"
              variant="ghost"
              shape="default"
              role="tab"
              aria-selected={active}
              onClick={() => setSideTab(tab)}
              className={cn(
                "h-[30px] rounded-[7px] px-4.5 text-xs font-normal",
                active
                  ? activeClass
                  : "text-muted-foreground hover:bg-transparent hover:text-foreground",
              )}
            >
              {tab}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

const FAQ_ITEMS = [
  {
    id: "earn-withdraw",
    question: "Apakah saham di Earn bisa ditarik kapan saja?",
    answer: "Ya. Saham dapat ditarik kembali ke portofolio utama tanpa penalti penguncian.",
    defaultOpen: false,
  },
  {
    id: "earn-yield",
    question: "Bagaimana imbal hasil Earn dihitung?",
    answer: "Imbal hasil dihitung harian dan otomatis dikreditkan ke saldo akun Anda.",
    defaultOpen: true,
  },
] as const;

export function InteractiveFaqAccordion() {
  return (
    <Accordion
      multiple
      defaultValue={FAQ_ITEMS.filter((item) => item.defaultOpen).map((item) => item.id)}
      className="flex-row flex-wrap items-start gap-6"
    >
      {FAQ_ITEMS.map((item) => (
        <AccordionItem key={item.id} value={item.id} className="w-full max-w-[460px]">
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function InteractiveTradeToggle() {
  const [side, setSide] = useState<"BELI" | "JUAL">("BELI");

  return (
    <div
      role="tablist"
      aria-label="Trade side toggle"
      className="inline-flex h-10 w-[256px] items-center rounded-[10px] border border-white/15 bg-background p-0.5"
    >
      <Button
        type="button"
        variant="ghost"
        shape="default"
        role="tab"
        aria-selected={side === "JUAL"}
        onClick={() => setSide("JUAL")}
        className={cn(
          "h-[34px] flex-1 rounded-lg text-xs font-semibold",
          side === "JUAL"
            ? "bg-destructive text-white hover:bg-destructive/90 hover:text-white"
            : "text-muted-foreground hover:bg-transparent hover:text-foreground",
        )}
      >
        JUAL
      </Button>
      <Button
        type="button"
        variant="ghost"
        shape="default"
        role="tab"
        aria-selected={side === "BELI"}
        onClick={() => setSide("BELI")}
        className={cn(
          "h-[34px] flex-1 rounded-lg text-xs font-semibold",
          side === "BELI"
            ? "bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
            : "text-muted-foreground hover:bg-transparent hover:text-foreground",
        )}
      >
        BELI
      </Button>
    </div>
  );
}
