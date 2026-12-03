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

- `apps/`
  - `web/` — the Next.js app
    - `messages/`
      - `id.json`, `en.json` — user-facing text, grouped by feature
    - `src/app/` — thin routes
      - `layout.tsx`, `providers.tsx`, `globals.css`, `page.tsx` (landing)
      - `(dashboard)/` — `home`, `markets`, `markets/[assetId]`, `stocks/[symbol]`, `portfolio`, `history`, `help`, `settings`, `settings/security`, `deposit`, `withdraw`, `demo-devnet`
      - `api/` — `quotes/[symbol]`, `analysis/[symbol]`, `wallet/solana-balance`, `wallet/official-holdings`
    - `src/features/` — one folder per part of the app
      - `buy-stock/` — view, controller hook, quote service, schema, reducer, `components/`
      - `account/`, `landing/`, `home/`, `markets/`, `portfolio/`, `history/`, `deposit-withdraw/`, `settings/`, `help/`, `devnet-demo/`
    - `src/components/`
      - `ui/` — shadcn components
      - `layout/` — app shell, sidebar, header, language toggle, price ticker
      - `common/` — page header, detail list, stock logo, currency input, and similar shared pieces
    - `src/lib/` — HTTP client, API paths, formatters, `cn`, `brand-colors.ts`
    - `src/server/` — server-only quote and session code. Server env vars are read from `process.env`; public ones use `NEXT_PUBLIC_*`. The names are listed in `apps/web/.env.example`.
    - `src/i18n/` — next-intl request config and the `NEXT_LOCALE` cookie
- `packages/`
  - `core/` — quotes, issuer ranking, eligibility, AI analysis, Solana reads (`@1stocks/core`)
  - `shared/` — shared types and constants (`@1stocks/shared`)
  - `asset-catalog/` — stocks, issuers, and `supported-stocks.ts` (`@1stocks/asset-catalog`)
- `contracts/solana/` — devnet demo token scripts (`@1stocks/solana-tooling`)

## View, hook, and service

A route only loads the page. The page renders. The hook owns state and calls a service.

```tsx
// src/app/(dashboard)/stocks/[symbol]/page.tsx
export default async function StockRoute({ params }: { params: Promise<{ symbol: string }> }) {
  const stock = findSupportedStock((await params).symbol);
  if (!stock) notFound();
  return <BuyStockPage symbol={stock.symbol} />;
}

// src/features/buy-stock/buy-stock-page.tsx
export function BuyStockPage({ symbol }: { symbol: SupportedSymbol }) {
  const flow = useBuyFlow(symbol);
  if (flow.step.name === "review") return <OrderReview {...flow.review} />;
  return <StockDetail flow={flow} />;
}

// use-buy-flow.ts calls requestQuotes() in quote-service.ts, which fetches /api/quotes/[symbol].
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
- `primary` `#b3dc62`, `primary-hover` `#7fae2c`, `primary-foreground` `#0d1608`
- `secondary`, `muted`, and `accent` `#192417`
- `muted-foreground` `#8fa18c`
- `brand-subtle` `#26351a`
- `border` `#233020`, `input` `#3c6f63`, `ring` `#b3dc62`
- `destructive` `#ffaaa1` with `destructive-foreground` `#0d1608`
- `success` matches `primary`; `warning` `#f3b544`; `info` `#6fa8ff`
- Ondo issuer: `#dda071` / `#322112` / `#573b23` (`issuer-ondo`, `issuer-ondo-bg`, `issuer-ondo-border`)

`globals.css` also defines sidebar, chart, and alert surface tokens. Privy reads `background` and `primary` from `src/lib/brand-colors.ts` because it cannot use CSS variables.
