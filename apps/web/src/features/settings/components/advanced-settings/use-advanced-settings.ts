"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { defaultSlippage, type SlippageOption } from "@/features/settings/model/advanced-settings";

export function useAdvancedSettings(address: string | undefined) {
  const t = useTranslations("settings.advanced");
  const account = useTranslations("account");
  const [slippage, setSlippage] = useState<SlippageOption>(defaultSlippage);

  async function copyAddress() {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      toast.success(account("addressCopied"));
    } catch {
      return;
    }
  }

  return { slippage, setSlippage, copyAddress, copiedLabel: t("copy") };
}
