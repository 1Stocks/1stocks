"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import {
  chainDotClass,
  isSlippageOption,
  slippageOptions,
  supportedChains,
} from "@/features/settings/model/advanced-settings";
import { MaskedWalletAddress } from "@/features/settings/components/masked-wallet-address";
import { SettingsInfoRow } from "@/features/settings/components/settings-info-row";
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
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{t("title")}</CardTitle>
        <CardDescription>{t("intro")}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-2">
          <p className="text-sm text-muted-foreground">{t("walletAddress")}</p>
          <InputGroup size="sm">
            <div className="min-w-0 flex-1">
              {address ? (
                <MaskedWalletAddress length={address.length} />
              ) : (
                <span className="text-sm text-muted-foreground">{account("preparingWallet")}</span>
              )}
            </div>
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="xs" disabled={!address} onClick={() => void copyAddress()}>
                {t("copy")}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>
        <SettingsInfoRow label={t("walletProvider")} value={t("walletProviderValue")} />
        <Separator />
        <div className="grid min-w-0 gap-3">
          <SettingsInfoRow
            label={<h2 className="text-sm font-semibold text-foreground">{t("chains")}</h2>}
            labelClassName="text-foreground"
            value={t.rich("chainCount", {
              count: supportedChains.length,
              mono: (chunks) => <span className="font-mono tabular-nums">{chunks}</span>,
            })}
          />
          <ul className="flex w-full min-w-0 flex-wrap gap-2">
            {supportedChains.map((chain, index) => (
              <li
                key={chain.id}
                className="flex max-w-full items-center gap-2 rounded-full border border-border px-2.5 py-1 text-sm"
              >
                <span
                  className={cn("size-2 shrink-0 rounded-full", chainDotClass(index))}
                  aria-hidden
                />
                <span className="min-w-0 break-words">{chain.name}</span>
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
