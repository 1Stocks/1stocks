"use client";

import { useSignTransaction, useWallets } from "@privy-io/react-auth/solana";
import { useConnectWallet } from "@privy-io/react-auth";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useWalletSession, walletSolanaAddress } from "@/features/account/model/use-wallet-session";
import type { MockDevnetSigner } from "@/types/mock-devnet.types";

export function MockDevnetConfirm({
  disabled,
  children,
  confirm,
}: {
  disabled: boolean;
  children: string;
  confirm: (sign: MockDevnetSigner) => void;
}) {
  const owner = walletSolanaAddress(useWalletSession());
  const { ready, wallets } = useWallets();
  const { signTransaction } = useSignTransaction();
  const { connectWallet } = useConnectWallet();
  const t = useTranslations("demoBuy");
  const account = useTranslations("account");
  const wallet = wallets.find(({ address }) => address === owner);
  if (disabled || !ready) {
    return (
      <Button type="button" className="w-full" disabled>
        {disabled ? children : account("preparingWallet")}
      </Button>
    );
  }
  if (!wallet && owner) {
    const hint = t("connectQuoteWallet", { address: `${owner.slice(0, 4)}…${owner.slice(-4)}` });
    return (
      <div className="grid gap-2">
        <p className="text-sm text-muted-foreground">{hint}</p>
        <Button
          type="button"
          className="w-full"
          onClick={() => connectWallet({ walletChainType: "solana-only", description: hint })}
        >
          {t("connectSolana")}
        </Button>
      </div>
    );
  }
  return (
    <Button
      type="button"
      className="w-full"
      disabled={!wallet}
      onClick={() => {
        if (!wallet) return;
        confirm(
          async (transaction) =>
            (
              await signTransaction({
                wallet,
                transaction,
                chain: "solana:devnet",
                options: { uiOptions: { showWalletUIs: true } },
              })
            ).signedTransaction,
        );
      }}
    >
      {children}
    </Button>
  );
}
