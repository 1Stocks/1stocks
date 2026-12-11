import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { helpFaqKeys } from "@/features/help/help-faq";
import type { ScreenProps } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { Panel, PreviewTitle } from "@/components/common/product-controls";

export function Information({ account, screen, go }: ScreenProps) {
  const { t } = useSimulationCopy();
  const help = useTranslations("help");
  const disclaimer = useTranslations("disclaimer");
  return (
    <div className="grid max-w-3xl gap-4">
      <Button
        variant="link"
        className="w-fit"
        onClick={() => go(account.user ? "home" : "welcome")}
      >
        <ArrowLeft />
        {t("copy.back")}
      </Button>
      <PreviewTitle title={screen === "help" ? help("title") : disclaimer("title")} />
      {screen === "help" ? (
        <Accordion aria-label={help("faqLabel")} className="gap-2">
          {helpFaqKeys.map((key) => (
            <AccordionItem value={key} key={key}>
              <AccordionTrigger>{help(`faq.${key}.question`)}</AccordionTrigger>
              <AccordionContent>{help(`faq.${key}.answer`)}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      ) : (
        <Panel>
          <p className="text-sm text-muted-foreground">{disclaimer("effective")}</p>
          {(["notShares", "dividends", "eligibility", "risk"] as const).map((key) => (
            <section className="grid gap-1" key={key}>
              <h2 className="font-serif text-2xl">{disclaimer(`${key}.title`)}</h2>
              <p className="text-sm text-muted-foreground">{disclaimer(`${key}.body`)}</p>
            </section>
          ))}
        </Panel>
      )}
    </div>
  );
}
