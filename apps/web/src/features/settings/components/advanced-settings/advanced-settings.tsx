"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { CardStack } from "@/components/common/card-stack";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton } from "@/components/ui/input-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import {
  chainMarkSheet,
  isSlippageOption,
  slippageOptions,
  supportedChains,
} from "@/features/settings/model/advanced-settings";
import { MaskedWalletAddress } from "@/features/settings/components/masked-wallet-address";
import { SettingsInfoRow } from "@/features/settings/components/settings-info-row";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint } from "@/lib/formatters";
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
    <CardStack>
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </div>

      <Card>
        <CardContent className="grid gap-5">
          <div className="grid gap-2">
            <p className="text-sm text-muted-foreground">{t("walletAddress")}</p>
            <InputGroup size="sm">
              <div className="min-w-0 flex-1">
                {address ? (
                  <MaskedWalletAddress length={address.length} />
                ) : (
                  <span className="text-sm text-muted-foreground">
                    {account("preparingWallet")}
                  </span>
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

          <Button nativeButton={false} render={<Link href="/settings/export-key" />}>
            {t("exportAction")}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">{t("chains")}</CardTitle>
          <CardDescription>
            {t.rich("chainCount", {
              count: supportedChains.length,
              mono: (chunks) => <span className="font-mono tabular-nums">{chunks}</span>,
            })}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5">
          <div className="grid min-w-0 gap-3">
            <ul className="grid w-full min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {supportedChains.map((chain) => (
                <li
                  key={chain.id}
                  className="flex h-10 min-w-0 items-center gap-2 rounded-[10px] bg-black px-2.5 text-sm"
                >
                  <span
                    aria-hidden
                    className="size-[22px] shrink-0 bg-no-repeat"
                    style={{
                      backgroundImage: `url(${chainMarkSheet.src})`,
                      backgroundSize: `${chainMarkSheet.width}px ${chainMarkSheet.height}px`,
                      backgroundPosition: `-${chain.mark.x}px -${chain.mark.y}px`,
                    }}
                  />
                  <span className="min-w-0 break-words">{chain.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">{t("slippage")}</CardTitle>
          <CardDescription>{t("slippageDesc")}</CardDescription>
        </CardHeader>

        <CardContent>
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
        </CardContent>
      </Card>
    </CardStack>
  );
}
