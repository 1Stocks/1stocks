import type { WalletSession } from "./use-wallet-session";

export function canPreviewStock(status: WalletSession["status"]) {
  return status === "signed-in" || status === "unconfigured";
}

export function isPrivyAppIdValid(appId: string) {
  // The Privy React provider rejects an App ID whose length is not 25.
  return appId.length === 25;
}

type LinkedAccount = {
  type: string;
  chainType?: string;
  walletClientType?: string;
  address?: string;
  walletIndex?: number | null;
  connectorType?: string;
  latestVerifiedAt?: Date | null;
};

export function externalLoginWallet(accounts: readonly LinkedAccount[]) {
  let selected: { address: string; chain: "solana" | "ethereum" } | undefined;
  let latest = -Infinity;

  for (const account of accounts) {
    if (
      account.type !== "wallet" ||
      !account.address ||
      (account.chainType !== "solana" && account.chainType !== "ethereum") ||
      account.walletClientType === "privy" ||
      account.walletClientType === "privy-v2" ||
      account.connectorType === "embedded"
    ) {
      continue;
    }

    const verifiedAt = account.latestVerifiedAt?.getTime() ?? -Infinity;
    if (selected && verifiedAt <= latest) continue;
    selected = { address: account.address, chain: account.chainType };
    latest = verifiedAt;
  }
  return selected;
}

export function embeddedSolanaAddress(accounts: readonly LinkedAccount[]) {
  const wallets = accounts.filter(
    (account) =>
      account.type === "wallet" &&
      account.chainType === "solana" &&
      (account.walletClientType === "privy" || account.walletClientType === "privy-v2") &&
      Boolean(account.address),
  );
  return (wallets.find((wallet) => wallet.walletIndex === 0) ?? wallets[0])?.address;
}
