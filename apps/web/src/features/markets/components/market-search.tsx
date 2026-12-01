"use client";

import Form from "next/form";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

export function MarketSearch({
  id,
  query = "",
  className,
}: {
  id: string;
  query?: string;
  className?: string;
}) {
  const t = useTranslations("markets");
  const label = id === "pencarian-global" ? t("globalSearch") : t("filter");
  return (
    <Form action="/markets" role="search" aria-label={label} className={className}>
      <InputGroup size="sm">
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
          defaultValue={query}
          placeholder={t("searchPlaceholder")}
          maxLength={80}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton type="submit" size="sm">
            {t("searchSubmit")}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </Form>
  );
}
