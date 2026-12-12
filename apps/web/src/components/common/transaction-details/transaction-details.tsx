import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { ReactNode } from "react";

export function TransactionDetails({ children }: { children: ReactNode }) {
  const t = useTranslations("tradeDetails");
  return (
    <Collapsible className="grid gap-2">
      <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-md py-1 text-left text-sm font-medium text-muted-foreground hover:text-foreground">
        {t("title")}
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform group-aria-expanded:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="grid gap-2 text-sm">{children}</CollapsibleContent>
    </Collapsible>
  );
}
