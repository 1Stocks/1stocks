import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import { DsComponentsCanvas, DsPage, DsPanelSection } from "./design-system-layout";
import { DomainBlocks } from "./domain-blocks";
import { PrimitivesBlocks } from "./primitives-blocks";

const semanticColors = [
  { token: "background", className: "bg-background" },
  { token: "card", className: "bg-card" },
  { token: "primary", className: "bg-primary" },
  { token: "primary-hover", className: "bg-primary-hover" },
  { token: "secondary", className: "bg-secondary" },
  { token: "muted", className: "bg-muted" },
  { token: "border", className: "bg-border" },
  { token: "destructive", className: "bg-destructive" },
  { token: "success", className: "bg-success" },
  { token: "warning", className: "bg-warning" },
  { token: "info", className: "bg-info" },
  { token: "issuer-ondo", className: "bg-issuer-ondo" },
] as const;

const typeSpecimens = [
  { className: "text-hero-display", label: "1stocks/hero-display" },
  { className: "text-section-display", label: "1stocks/section-display" },
  { className: "text-big-num", label: "1stocks/big-metric" },
  { className: "font-display text-display-1", label: "1stocks/app-h1" },
  { className: "text-card-title", label: "1stocks/card-title" },
  {
    className: "text-body text-[17px] leading-[1.55] tracking-[-0.005em]",
    label: "1stocks/hero-support",
  },
  { className: "text-body", label: "1stocks/body" },
  { className: "text-mono-num", label: "1stocks/mono-num" },
  { className: "text-eyebrow", label: "1stocks/eyebrow" },
] as const;

async function DevUiShowcase() {
  const t = await getTranslations("common.devUi");

  return (
    <DsPage>
      <DsPanelSection
        eyebrow={t("colorsEyebrow")}
        title={t("colorsTitle")}
        description={t("colorsDescription")}
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {semanticColors.map(({ token, className }) => (
            <li key={token} className="overflow-hidden rounded-xl border border-white/10 bg-card">
              <div className={cn("h-16 w-full border-b border-white/10", className)} />
              <p className="px-3 py-2 font-mono text-xs text-foreground">{token}</p>
            </li>
          ))}
        </ul>
      </DsPanelSection>

      <DsPanelSection
        eyebrow={t("typographyEyebrow")}
        title={t("typographyTitle")}
        titleClassName="font-display"
        description={t("typographyDescription")}
      >
        <ul className="flex flex-col gap-6 rounded-xl border border-white/10 bg-card p-8">
          {typeSpecimens.map(({ className, label }) => (
            <li
              key={label}
              className="flex flex-col gap-2 border-b border-white/5 pb-6 last:border-0 last:pb-0"
            >
              <p className="font-mono text-xs text-primary-hover">{label}</p>
              <p className={className}>{t("typeSample")}</p>
            </li>
          ))}
        </ul>
      </DsPanelSection>

      <DsComponentsCanvas>
        <PrimitivesBlocks
          labels={{
            buttons: t("buttons"),
            buttonMatrixSubtitle: t("buttonMatrixSubtitle"),
            statusBadge: t("statusBadge"),
            badgeSubtitle: t("badgeSubtitle"),
            amountInput: t("amountInput"),
            inputSubtitle: t("inputSubtitle"),
            sidebarNavItem: t("sidebarNavItem"),
            sidebarNavItemSubtitle: t("sidebarNavItemSubtitle"),
            assetCard: t("assetCard"),
            assetCardSubtitle: t("assetCardSubtitle"),
            languageSwitcher: t("languageSwitcher"),
            languageSwitcherSubtitle: t("languageSwitcherSubtitle"),
            segmentedControl: t("segmentedControl"),
            segmentedControlSubtitle: t("segmentedControlSubtitle"),
          }}
        />
        <DomainBlocks
          labels={{
            transactionTypeIcon: t("transactionTypeIcon"),
            transactionTypeIconSubtitle: t("transactionTypeIconSubtitle"),
            calloutNote: t("calloutNote"),
            calloutNoteSubtitle: t("calloutNoteSubtitle"),
            verificationStatusBadge: t("verificationStatusBadge"),
            verificationStatusBadgeSubtitle: t("verificationStatusBadgeSubtitle"),
            sidebarShell: t("sidebarShell"),
            sidebarShellSubtitle: t("sidebarShellSubtitle"),
            faqAccordionItem: t("faqAccordionItem"),
            faqAccordionItemSubtitle: t("faqAccordionItemSubtitle"),
            portfolioAllocationCard: t("portfolioAllocationCard"),
            portfolioAllocationCardSubtitle: t("portfolioAllocationCardSubtitle"),
            hoverStatesHeader: t("hoverStatesHeader"),
            tradeSegmentedToggle: t("tradeSegmentedToggle"),
            bentoVerificationTile: t("bentoVerificationTile"),
          }}
        />
      </DsComponentsCanvas>
    </DsPage>
  );
}

export { DevUiShowcase };
