import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { pageTitle, panel } from "@/components/layout/legacy-styles";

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
    <div className="grid max-w-4xl gap-[18px]">
      <h1 className={pageTitle}>{t("title")}</h1>
      <section aria-label={t("faq")} className={panel}>
        {questions.map(([question, answer]) => (
          <details
            key={question}
            className="border-b border-solid border-landing-border last:border-0"
          >
            <summary className="min-h-11 cursor-pointer py-3 font-medium text-foreground marker:text-landing-accent">
              {t(question)}
            </summary>
            <p className="max-w-[70ch] pb-4 pl-4 text-sm text-landing-muted">{t(answer)}</p>
          </details>
        ))}
      </section>
      <Link href="/#disclaimer" className="w-fit text-sm text-landing-accent hover:underline">
        {t("disclaimer")}
      </Link>
    </div>
  );
}
