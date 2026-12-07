"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import {
  chainDotClass,
  isSlippageOption,
  slippageOptions,
  supportedChains,
} from "@/features/settings/model/advanced-settings";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useAdvancedSettings } from "./use-advanced-settings";

export function AdvancedSettings() {
  const t = useTranslations("settings.advanced");
  const account = useTranslations("account");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const address =
    session.status === "signed-in" && session.wallet.status === "ready"
      ? session.wallet.address
      : undefined;
  const { slippage, setSlippage, copyAddress } = useAdvancedSettings(address);

  if (session.status !== "signed-in") return null;

  return (
    <Card className="max-w-3xl">
      <CardContent className="grid gap-5">
        <div>
          <h1 className="text-lg font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("intro")}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{t("walletAddress")}</p>
            <p className="font-mono text-sm break-all tabular-nums">
              {address ?? account("preparingWallet")}
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!address}
            onClick={() => void copyAddress()}
          >
            {t("copy")}
          </Button>
        </div>
        <div className="flex items-baseline justify-between gap-4 text-sm">
          <p className="text-muted-foreground">{t("walletProvider")}</p>
          <p className="text-end">{t("walletProviderValue")}</p>
        </div>
        <Separator />
        <div className="grid gap-3">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-sm font-semibold">{t("chains")}</h2>
            <p className="text-sm text-muted-foreground">
              {t.rich("chainCount", {
                count: supportedChains.length,
                mono: (chunks) => <span className="font-mono tabular-nums">{chunks}</span>,
              })}
            </p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {supportedChains.map((chain, index) => (
              <li
                key={chain.id}
                className="flex items-center gap-2 rounded-full border border-border px-2.5 py-1 text-sm"
              >
                <span className={cn("size-2 rounded-full", chainDotClass(index))} aria-hidden />
                {chain.name}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-3">
          <h2 className="text-sm font-semibold">{t("slippage")}</h2>
          <RadioGroup
            value={slippage}
            onValueChange={(value) => {
              if (isSlippageOption(value)) setSlippage(value);
            }}
            className="flex flex-wrap gap-2"
            aria-label={t("slippage")}
          >
            {slippageOptions.map((option) => (
              <FieldLabel
                key={option}
                className="h-8 w-auto cursor-pointer rounded-full border border-border px-3 font-mono text-sm tabular-nums has-data-checked:border-primary has-data-checked:text-primary"
              >
                <RadioGroupItem value={option} className="sr-only" />
                {formatDecimalPoint(option, locale)}%
              </FieldLabel>
            ))}
          </RadioGroup>
        </div>
        <Button
          nativeButton={false}
          className="mx-auto"
          render={<Link href="/settings/export-key" />}
        >
          {t("exportAction")}
        </Button>
      </CardContent>
    </Card>
  );
}
