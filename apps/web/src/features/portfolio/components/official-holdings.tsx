"use client";

import { useWalletSession } from "@/features/account/use-wallet-session";
import { useOfficialHoldings } from "@/features/portfolio/use-official-holdings";

function Holdings({ address, symbol }: { address: string; symbol: string }) {
  const holdings = useOfficialHoldings(symbol, address);

  if (holdings.isPending) return <p role="status">Memuat saldo mainnet…</p>;
  if (holdings.isError) return <p role="alert">Saldo mainnet belum bisa dimuat.</p>;
  if (holdings.data.holdings.length === 0)
    return <p>Belum ada saldo AAPLx atau AAPLon di dompet ini.</p>;

  return (
    <ul className="grid w-full gap-2 text-sm">
      {holdings.data.holdings.map((holding) => (
        <li
          key={holding.account}
          className="grid gap-1 border-t border-landing-border py-2 wrap-anywhere"
        >
          <strong>{holding.token}</strong>
          <span>
            {holding.amountDisplay?.replace(".", ",") ?? `${holding.amountAtomic} unit atomik`}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function OfficialHoldings({ symbol }: { symbol: string }) {
  const session = useWalletSession();
  if (
    session.status === "loading" ||
    (session.status === "signed-in" && session.wallet.status === "loading")
  ) {
    return <p role="status">Menyiapkan dompet Solana…</p>;
  }
  if (session.status === "signed-in") {
    if (session.wallet.status === "ready") {
      return (
        <Holdings key={session.wallet.address} address={session.wallet.address} symbol={symbol} />
      );
    }
    return <p>Dompet perlu siap sebelum saldo mainnet dapat dibaca.</p>;
  }
  return <p>Masuk untuk melihat saldo AAPLx dan AAPLon dari dompet Solana.</p>;
}
