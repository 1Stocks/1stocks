import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

const questions = [
  ["whatIsTokenQuestion", "whatIsTokenAnswer"],
  ["compareQuestion", "compareAnswer"],
  ["previewQuestion", "previewAnswer"],
  ["walletQuestion", "walletAnswer"],
  ["fundingQuestion", "fundingAnswer"],
] as const;

export async function HelpPage() {
  const t = await getTranslations("help");
  return (
    <div className="grid max-w-4xl gap-4.5">
      <PageHeader title={t("title")} />
      <Accordion multiple aria-label={t("faq")}>
        {questions.map(([question, answer]) => (
          <AccordionItem key={question} value={question}>
            <AccordionTrigger>{t(question)}</AccordionTrigger>
            <AccordionContent className="max-w-prose text-muted-foreground">
              {t(answer)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Button
        variant="link"
        className="w-fit"
        nativeButton={false}
        render={<Link href="/#disclaimer" />}
      >
        {t("disclaimer")}
      </Button>
    </div>
  );
}
