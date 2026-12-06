"use client";

import { useState, type FocusEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { getMarkets } from "@/services/markets.service";
import { cn } from "@/lib/utils";
import { SearchSuggestion } from "./components/search-suggestion";

export function MarketSearch({
  id,
  query = "",
  className,
  onValueChange,
}: {
  id: string;
  query?: string;
  className?: string;
  onValueChange?: (value: string) => void;
}) {
  const t = useTranslations("markets");
  const [local, setLocal] = useState(query);
  const [open, setOpen] = useState(false);
  const suggest = !onValueChange;
  const label = id === "pencarian-global" ? t("globalSearch") : t("filter");
  const value = onValueChange ? query : local;
  const term = value.trim();
  const suggestions = useQuery({
    queryKey: ["header-search", term],
    queryFn: ({ signal }) => getMarkets({ q: term, pageSize: 5, signal }),
    enabled: suggest && term.length > 0,
  });
  const items = suggestions.data?.items ?? [];

  function change(next: string) {
    if (onValueChange) {
      onValueChange(next);
      return;
    }
    setLocal(next);
    setOpen(true);
  }

  function blur(event: FocusEvent<HTMLElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setOpen(false);
  }

  return (
    <search aria-label={label} className={cn("relative", className)} onBlur={blur}>
      <InputGroup size="sm" className="h-10 rounded-lg bg-[#111412]">
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <label htmlFor={id} className="sr-only">
          {t("searchLabel")}
        </label>
        <InputGroupInput
          id={id}
          type="search"
          name="q"
          value={value}
          placeholder={t("searchPlaceholder")}
          maxLength={80}
          autoComplete="off"
          className="market-search-input"
          onChange={(event) => change(event.target.value)}
          onFocus={() => setOpen(true)}
        />
      </InputGroup>
      {suggest && open && term.length > 0 ? (
        <div className="absolute top-[calc(100%+8px)] left-0 z-50 w-full overflow-hidden rounded-xl bg-[#111412] py-2 shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
          <p className="px-3 py-1 text-[10px] tracking-wide text-[#6E7871] uppercase">
            {t("searchResults")}
          </p>
          {items.length === 0 ? null : (
            <ul>
              {items.map((stock) => (
                <SearchSuggestion key={stock.id} stock={stock} />
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </search>
  );
}
