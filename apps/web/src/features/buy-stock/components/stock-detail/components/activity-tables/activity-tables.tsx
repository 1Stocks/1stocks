"use client";

import { useTranslations } from "next-intl";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import type { TradingProfile } from "@/types/trading-profile.types";
import { HistoryCards } from "./components/history-cards";
import { HoldingCards } from "./components/holding-cards";

export function HistoryPanel({
  profile,
  pending = false,
}: {
  profile: TradingProfile;
  pending?: boolean;
}) {
  const t = useTranslations("buyStock");

  if (profile.history.length === 0 && !pending) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>{t("trade.history.emptyTitle")}</EmptyTitle>
          <EmptyDescription>{t("trade.history.emptyBody")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return <HistoryCards profile={profile} pending={pending} />;
}

export function HoldingsPanel({ profile }: { profile: TradingProfile }) {
  const t = useTranslations("buyStock");

  if (profile.holdings.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>{t("trade.holdings.emptyTitle")}</EmptyTitle>
          <EmptyDescription>{t("trade.holdings.emptyBody")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return <HoldingCards profile={profile} />;
}
