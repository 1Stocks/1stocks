import Link from "next/link";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const steps = ["choose", "lend", "receive"] as const;
const risks = ["rate", "partner", "liquidity", "price", "deposit"] as const;

export function EarnGuide() {
  const t = useTranslations("earn");
  return (
    <section className="grid min-w-0 gap-3 rounded-[14px] border border-border bg-card p-[18px]">
      <h2 className="font-serif text-2xl">{t("how")}</h2>
      <ol className="grid gap-3.5">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="grid size-[26px] shrink-0 place-items-center rounded-full border border-input bg-secondary text-xs font-semibold text-primary">
              {index + 1}
            </span>
            <div className="grid gap-0.5">
              <strong className="text-sm">{t(`steps.${step}.title`)}</strong>
              <p className="text-[13px] text-muted-foreground">{t(`steps.${step}.body`)}</p>
            </div>
          </li>
        ))}
      </ol>
      <Collapsible className="rounded-[10px] border border-border px-3.5 text-sm">
        <CollapsibleTrigger className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 text-left font-semibold">
          {t("risks")}
          <Plus
            aria-hidden
            className="size-4 shrink-0 text-primary transition-transform group-data-panel-open:rotate-45 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="grid list-disc gap-1.5 pl-5 text-[13px] text-muted-foreground">
            {risks.map((risk) => (
              <li key={risk}>{t(`riskDetails.${risk}`)}</li>
            ))}
          </ul>
          <Button
            variant="link"
            nativeButton={false}
            render={<Link href="/help" />}
            className="my-1 px-0"
          >
            {t("faq")}
          </Button>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}
