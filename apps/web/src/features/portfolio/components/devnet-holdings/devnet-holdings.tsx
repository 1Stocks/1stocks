"use client";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { address, createSolanaRpc, type Address } from "@solana/kit";
import {
  fetchAllMaybeToken,
  findAssociatedTokenPda,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatAtomic } from "@/features/buy-stock/model/quote-display";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Asset = { symbol: string; mint: Address; decimals: number };
const rpc = createSolanaRpc("https://api.devnet.solana.com");
async function balances(owner: Address, assets: Asset[], signal: AbortSignal) {
  const accounts = await Promise.all(
    assets.map(
      async (a) =>
        (
          await findAssociatedTokenPda({ owner, mint: a.mint, tokenProgram: TOKEN_PROGRAM_ADDRESS })
        )[0],
    ),
  );
  return (
    await fetchAllMaybeToken(rpc, accounts, {
      commitment: "confirmed",
      abortSignal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
    })
  ).map((account, i) => {
    if (!account.exists) return "0";
    if (
      account.programAddress !== TOKEN_PROGRAM_ADDRESS ||
      account.data.mint !== assets[i].mint ||
      account.data.owner !== owner
    )
      throw new Error("Unexpected token account");
    return account.data.amount.toString();
  });
}
export function DevnetHoldings({ assets }: { assets: Asset[] }) {
  const t = useTranslations("demoBuy");
  const p = useTranslations("portfolio");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const owner =
    session.status === "signed-in" &&
    session.wallet.status === "ready" &&
    session.wallet.chain === "solana"
      ? session.wallet.address
      : null;
  const q = useQuery({
    queryKey: ["devnet-buy-balances", owner, assets],
    queryFn: ({ signal }) => balances(address(owner!), assets, signal),
    enabled: Boolean(owner && assets.length),
    refetchOnMount: "always",
  });
  if (!owner || !assets.length) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("holdings")}</CardTitle>
      </CardHeader>
      <CardContent>
        {q.isError ? (
          <p role="alert">{t("unavailable")}</p>
        ) : q.data ? (
          <ul>
            {assets.map((asset, i) => (
              <li key={asset.mint}>
                {asset.symbol} · {formatAtomic(q.data[i], asset.decimals, locale)}
              </li>
            ))}
          </ul>
        ) : (
          <p role="status">{p("loading")}</p>
        )}
      </CardContent>
    </Card>
  );
}
