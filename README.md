# 1Stocks

1Stocks adalah agregator saham tertokenisasi lintas penerbit dan jaringan untuk investor ritel Indonesia. Aplikasi menyatukan produk dari beberapa penerbit dan jaringan, dengan penjelasan AI opsional berdasarkan kuotasi dan dokumen penerbit.

## Kemampuan saat ini

- Pasar menampilkan katalog aset resmi dari xStocks, Ondo, dan bStocks. Detail menampilkan jaringan, alamat, dan sumber tiap produk.
- Pratinjau Apple membandingkan kuotasi LI.FI untuk AAPLx dan AAPLon di Solana mainnet. Masukkan nominal rupiah, bandingkan hasil, lalu tinjau pratinjau. AAPLB tercatat di BNB Chain dan dibatasi untuk Indonesia oleh penerbit. Pratinjau dasar memakai dua mint Apple di Solana. Lingkungan uji yang disetujui tim dapat menampilkan estimasi tambahan untuk deployment Apple di Ethereum dan BNB Smart Chain.
- Privy menyediakan login Google dan embedded wallet Solana jika dikonfigurasi. Portofolio membaca saldo AAPLx dan AAPLon dari Solana mainnet. Saldo SOL devnet tampil secara terpisah.
- Demo devnet berisi transfer SPL dengan aset uji dan persetujuan pengguna. Pembayaran rupiah, pembelian mainnet, dan eksekusi lintas chain masih dalam tahap rencana.

## Kelayakan sebelum pembelian

Seleksi produksi memerlukan bukti kebijakan penerbit, kelayakan investor, izin distribusi, dan kesiapan wallet serta rute. Pemeringkat membandingkan eksposur saham dan biaya dalam anggaran setara. Kuotasi baca-saja dan analisis AI membantu pengguna memahami opsi yang tersedia. Eksekusi produksi masih nonaktif.

## Pengembangan lokal

Gunakan Node.js 22 atau versi yang kompatibel, lalu jalankan:

```bash
npm ci
npm run dev
```

Repo ini memakai npm workspaces. `npm run dev` dari root sama dengan `npm run dev -w apps/web`. Lockfile tetap satu di root.

Buka [localhost:3000](http://localhost:3000) atau langsung [pratinjau Apple](http://localhost:3000/stocks/aapl). Gunakan [contoh konfigurasi](apps/web/.env.example) dan [panduan AI serta demo devnet](apps/web/DEMO-SETUP.md) untuk layanan opsional. Jalankan `npm run check` untuk lint, tes, typecheck, dan production build.

Perbandingan lintas jaringan tersedia saat `MULTICHAIN_QUOTE_PREVIEW` bernilai true pada server lingkungan uji. UI menampilkan patokan USDC dan sumber pendanaan setiap rute. Pratinjau IDRX tetap memakai jumlah rupiah yang dimasukkan. Aktivasi di lingkungan publik menunggu review ADR 0002.

## Arsitektur dan kontribusi

- [Arsitektur, jaringan, dan batas implementasi](docs/architecture/tokenized-equities.md)
- [Usulan ADR 0002 tentang seleksi produk lintas jaringan](docs/adr/0002-seleksi-produk-lintas-jaringan.md)
- [Bukti pembatasan penerbit dan matriks kelayakan](docs/architecture/eligibility-evidence.md)
- [Matriks bukti verifikasi MVP Apple](docs/architecture/apple-mvp-verification.md)
- [Diagnosis simulasi kuotasi Apple di Solana](docs/architecture/apple-solana-simulation.md)
- [Workspace operator Solana](contracts/solana/README.md)

Gunakan satu branch dan satu pull request per perubahan untuk review tim.

## Folder structure

Coding standards for agents and contributors: [AGENTS.md](AGENTS.md).

- `apps/`
  - `web/` — the Next.js app
    - `messages/` — `id.json`, `en.json` (same shape)
    - `src/app/` — thin routes; `(dashboard)/` shell; `api/` handlers
    - `src/features/` — one capability folder each (`buy-stock`, `account`, `landing`, …)
      - Feature root: `index.ts`, `*-page.tsx`, `use-*.ts`, `*.constants.ts` when needed; plus nested `components/` units and `model/`
      - UI nests recursively: `components/<unit>/<unit>.tsx` with optional `use-*`, constants, and child `components/`
      - `devnet-demo` — Solana **testnet** SPL transfer demo (`/demo-devnet`), not stock trading
    - `src/services/` — client HTTP (`endpoint.constant.ts` = base paths; `*.service.ts` builds full URLs)
    - `src/types/` — web/API DTOs (domain types stay in `@1stocks/shared`)
    - `src/components/` — `ui/` (shadcn), `layout/`, `common/`
    - `src/lib/` — HTTP client, formatters, `cn`, brand colors
    - `src/server/` — server-only quote/session code (`process.env` / `NEXT_PUBLIC_*`; see `apps/web/.env.example`)
    - `src/i18n/` — next-intl + `NEXT_LOCALE` cookie
- `packages/` — `core`, `shared`, `asset-catalog`
- `contracts/solana/` — devnet demo token scripts

## View, hook, and service

A route only loads the page. The page renders. The hook owns state and calls `src/services`.

```tsx
// src/app/(dashboard)/stocks/[symbol]/page.tsx
export default async function StockRoute({ params }: { params: Promise<{ symbol: string }> }) {
  const stock = findSupportedStock((await params).symbol);
  if (!stock) notFound();
  return <BuyStockPage symbol={stock.symbol} />;
}

// src/features/buy-stock/buy-stock-page.tsx
export function BuyStockPage({ symbol }: { symbol: SupportedSymbol }) {
  const flow = useBuyStock(symbol);
  // …
}

// use-buy-stock.ts → @/services/quote.service → /api/quotes/[symbol]
```

## Translations

Add the same key to both `apps/web/messages/id.json` and `apps/web/messages/en.json`. The catalogs must keep the same shape. Read them with `useTranslations` or `getTranslations`.

The active language is the `NEXT_LOCALE` cookie (`id` or `en`). The header toggle writes that cookie. URLs do not include the locale. With no cookie, the app uses the browser language, then Indonesian.

## shadcn components

From the repo root:

```bash
cd apps/web && npx shadcn@latest add <name>
```

Do not pass `--overwrite` for the six owned files: `button`, `badge`, `alert`, `input`, `input-group`, `textarea`.

## Theme tokens

Dark green only. Use the token classes (`bg-background`, `text-primary`, `border-border`). Do not put hex colors in components.

- `background` `#0b100a`, `foreground` `#eaefed`
- `card` and `popover` `#121a10`
- `primary` `#b3dc62`, `primary-hover` `#cbe88e`, `primary-foreground` `#0d1608`
- `secondary`, `muted`, and `accent` `#192417`
- `muted-foreground` `#8fa18c` (Figcraft `text/secondary`; dimmer copy is `#7a8d77`)
- `brand-subtle` `#26351a`
- `border` `#233020`, `input` `#2c5e54`, `ring` `#b3dc62`
- `destructive` `#f2554f` with `destructive-foreground` `#0d1608`
- `success` `#2bd08f` (market up; brand lime stays `primary`); `warning` `#dda071`; `info` `#6fa8ff`
- Ondo issuer: `#dda071` / `#322112` / `#573b23` (`issuer-ondo`, `issuer-ondo-bg`, `issuer-ondo-border`)

`globals.css` also defines sidebar, chart, and alert surface tokens. Privy reads `background` and `primary` from `src/lib/brand-colors.ts` because it cannot use CSS variables.
