import { getTranslations } from "next-intl/server";
import { DocumentFrame } from "@/components/common/document-frame";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { helpFaqKeys } from "./help-faq";

export async function HelpPage() {
  const t = await getTranslations("help");
  return (
    <DocumentFrame title={t("title")} back={t("back")}>
      <Accordion aria-label={t("faqLabel")}>
        {helpFaqKeys.map((key) => (
          <AccordionItem
            key={key}
            value={key}
            className="mb-2 last:mb-0"
          >
            <AccordionTrigger>{t(`faq.${key}.question`)}</AccordionTrigger>
            <AccordionContent>
              {t(`faq.${key}.answer`)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </DocumentFrame>
  );
}
