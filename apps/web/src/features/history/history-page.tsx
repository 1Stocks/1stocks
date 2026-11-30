import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { pageTitle, panel, secondaryButton } from "@/components/layout/legacy-styles";

const filters = [
  { value: "semua", key: "all" },
  { value: "beli", key: "buy" },
  { value: "jual", key: "sell" },
  { value: "deposit", key: "deposit" },
  { value: "withdraw", key: "withdraw" },
  { value: "dividen", key: "dividend" },
] as const;

export async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: string | string[] }>;
}) {
  const t = await getTranslations("history");
  const { jenis } = await searchParams;
  const active = filters.find(({ value }) => value === jenis) ?? filters[0];

  return (
    <div className="grid gap-[18px]">
      <h1 className={pageTitle}>{t("title")}</h1>
      <nav aria-label={t("filter")} className="flex flex-wrap gap-2">
        {filters.map(({ value, key }) => (
          <Link
            href={value === "semua" ? "/history" : `/history?jenis=${value}`}
            key={value}
            aria-current={value === active.value ? "page" : undefined}
            className={`${secondaryButton} aria-[current]:border-landing-accent aria-[current]:text-landing-accent`}
          >
            {t(`filters.${key}`)}
          </Link>
        ))}
      </nav>
      <section
        className={`${panel} grid min-h-48 content-center justify-items-center gap-2 text-center`}
      >
        <h2 className="text-lg font-semibold text-foreground">{t(`empty.${active.key}`)}</h2>
        <p className="text-sm text-landing-muted">{t("note")}</p>
      </section>
    </div>
  );
}
