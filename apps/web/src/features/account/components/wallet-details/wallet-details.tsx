"use client";

import type { ComponentProps } from "react";
import { useTranslations } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { WalletAddress } from "@/components/common/wallet-address";
import { Button } from "@/components/ui/button";
import { type Wallet } from "@/features/account/model/use-wallet-session";
import { WalletBalance } from "./components/wallet-balance";
import { MockIdrxBalance } from "./components/mock-idrx-balance";

type AccountButtonProps = Pick<
  ComponentProps<typeof Button>,
  "variant" | "size" | "shape" | "className"
>;

export function WalletDetails({
  wallet,
  showBalance = false,
  mockDevnet = false,
  variant = "secondary",
  size = "default",
  shape,
  className,
}: {
  wallet: Wallet;
  showBalance?: boolean;
  mockDevnet?: boolean;
} & AccountButtonProps) {
  const t = useTranslations("account");
  const common = useTranslations("common");

  switch (wallet.status) {
    case "loading":
      return <p role="status">{t("preparingWallet")}</p>;
    case "unavailable":
      return (
        <>
          <p role="alert">{t("walletUnavailable")}</p>
          <Button
            variant={variant}
            size={size}
            shape={shape}
            className={className}
            type="button"
            onClick={wallet.retry}
          >
            {common("tryAgain")}
          </Button>
        </>
      );
    case "ready": {
      const label =
        wallet.source === "embedded"
          ? t("embeddedSolanaAddress")
          : wallet.chain === "solana"
            ? t("externalSolanaAddress")
            : t("externalEvmAddress");
      return (
        <>
          <DetailList>
            <DetailRow label={label} value={<WalletAddress address={wallet.address} />} />
          </DetailList>
          {showBalance &&
            wallet.chain === "solana" &&
            (mockDevnet ? (
              <MockIdrxBalance owner={wallet.address} />
            ) : (
              <WalletBalance address={wallet.address} />
            ))}
        </>
      );
    }
    default: {
      const unreachable: never = wallet;
      return unreachable;
    }
  }
}
