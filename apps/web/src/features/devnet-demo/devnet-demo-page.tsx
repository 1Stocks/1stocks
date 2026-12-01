import type { DemoToken } from "@1stocks/asset-catalog/demo";
import type { Address } from "@solana/kit";
import { pageTitle } from "@/components/layout/legacy-styles";
import { DevnetDemo } from "./devnet-demo";

export function DevnetDemoPage({ mint, tokens }: { mint: Address | null; tokens: DemoToken[] }) {
  return (
    <div className="grid max-w-2xl gap-4">
      <h1 className={pageTitle}>Demo Solana Devnet</h1>
      <p>
        Transfer token SPL demo ini berjalan terpisah dari pratinjau saham Apple. Token demo tidak
        memiliki nilai finansial.
      </p>
      <p className="text-sm text-landing-muted">
        Dompet pengirim memerlukan token demo dan SOL devnet. Dompet penerima harus sudah memiliki
        akun untuk mint yang sama.
      </p>
      <DevnetDemo mint={mint} tokens={tokens} />
    </div>
  );
}
