"use client";

import { useSignTransaction, useWallets } from "@privy-io/react-auth/solana";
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
  const { wallets } = useWallets();
  const { signTransaction } = useSignTransaction();
  const wallet = wallets.find(({ address }) => address === owner);
  return (
    <Button
      type="button"
      className="w-full"
      disabled={disabled || !wallet}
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
