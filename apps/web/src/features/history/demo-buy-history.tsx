"use client";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ExternalLink } from "@/components/common/external-link";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { buyReceipts, reconcileBuy } from "@/lib/solana/demo-buy-receipts";
import { formatIdr } from "@/features/buy-stock/model/quote-format";
import { useActiveLocale } from "@/i18n/use-locale";

export function DemoBuyHistory({ children }: { children: ReactNode }) {
  const t = useTranslations("demoBuy");
  const locale = useActiveLocale();
  const session = useWalletSession();
  const buyer =
    session.status === "signed-in" &&
    session.wallet.status === "ready" &&
    session.wallet.chain === "solana"
      ? session.wallet.address
      : null;
  const history = useQuery({
    queryKey: ["devnet-buy-history", buyer],
    enabled: Boolean(buyer),
    queryFn: async () =>
      Promise.all(buyReceipts(buyer!).map((r) => reconcileBuy(buyer!, r).catch(() => r))),
    refetchInterval: (q) => (q.state.data?.some((r) => r.status === "pending") ? 8000 : false),
    refetchOnMount: "always",
  });
  if (!buyer || !history.data?.length) return children;
  return (
    <section className="grid gap-3">
      <h2>{t("historyTitle")}</h2>
      <ul className="grid gap-2">
        {history.data.map((r) => (
          <li className="rounded-lg border p-3" key={r.signature}>
            {r.token} · {formatIdr(r.amount, locale)} · {t(r.status)}{" "}
            <ExternalLink href={`https://explorer.solana.com/tx/${r.signature}?cluster=devnet`}>
              {t("explorer")}
            </ExternalLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
