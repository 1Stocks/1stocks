"use client";

import { useTranslations } from "next-intl";

const DECOY_UNIT = "•";

export function MaskedWalletAddress({ length }: { length: number }) {
  const t = useTranslations("settings.advanced");
  const decoy = DECOY_UNIT.repeat(length);

  return (
    <span
      role="img"
      aria-label={t("addressHidden")}
      className="pointer-events-none font-mono text-sm break-all text-foreground tabular-nums blur-sm select-none"
    >
      {decoy}
    </span>
  );
}
