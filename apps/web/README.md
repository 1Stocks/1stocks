# 1Stocks web

## Jalankan di WSL

Gunakan Node.js 22 atau lebih baru dan jalankan dari root repo.

```bash
npm ci
npm run dev
```

`apps/web` adalah workspace npm `@1stocks/web`. Dari root, `npm run dev -w apps/web` sama dengan `npm run dev`. Lockfile tetap `package-lock.json` di root repo.

Buka [beranda](http://localhost:3000) atau [halaman Apple](http://localhost:3000/stocks/aapl) dari browser Windows. Perintah dev mengikat server ke `localhost:3000` dan melaporkan konflik jika port itu terpakai.

## Privy dan Google OAuth lokal

Isi `NEXT_PUBLIC_PRIVY_APP_ID` untuk app development di `apps/web/.env.local` sesuai [template env](.env.example), lalu mulai ulang server. App Client ID bersifat opsional. Jika App ID kosong, halaman Apple menyediakan pratinjau tamu.

- Di **Login methods** pada Privy Dashboard, aktifkan **Google** untuk app development. [Dokumentasi OAuth Privy](https://docs.privy.io/authentication/user-authentication/login-methods/oauth)
- Jika app development memakai **Configuration → App settings → Domains → Allowed origins → Web & mobile web**, masukkan `http://localhost:3000` tanpa path. [Dokumentasi allowed origins](https://docs.privy.io/recipes/dashboard/allowed-domains)
- Privy kembali ke halaman tempat login dimulai, yaitu `http://localhost:3000/` atau `http://localhost:3000/stocks/aapl`. Gunakan app development dengan **Allowed OAuth redirect URLs** kosong untuk HTTP lokal. Pengaturan daftar redirect terpisah dari allowed origins dan didokumentasikan untuk URL HTTPS. Pertahankan pengaturan redirect HTTPS pada app produksi. [Dokumentasi allowed OAuth redirects](https://docs.privy.io/recipes/react/allowed-oauth-redirects)

`http://127.0.0.1:3000` adalah origin browser yang berbeda. Pengujian standar memakai `http://localhost:3000`, jadi origin IP loopback tidak perlu didaftarkan. Jika alur lain sengaja menjalankan OAuth melalui IP loopback, konfigurasi origin itu secara terpisah jika didukung dashboard.

## Verifikasi

Dari root repo, jalankan unit test, lint, typecheck, dan build.

```bash
npm test
npm run lint
npm run build # Termasuk typecheck.
```

Setelah `npm run dev`, jalankan smoke test HTTP di terminal kedua.

```bash
node --test apps/web/tests/smoke.test.mjs
```

Smoke test memakai `http://localhost:3000` secara default. Gunakan URL itu juga sebagai `baseURL` pada pemeriksaan Playwright lokal. Smoke test guest preview dijalankan dengan App ID Privy kosong.

`apps/web/tests/smoke.test.mjs` needs a running server. `npm test` runs `test/*.test.ts` only and does not run the smoke file.

## Folder structure

- `messages/` — `id.json` and `en.json`
- `src/app/` — routes only
  - `page.tsx` — landing
  - `(dashboard)/layout.tsx` — app shell
  - `(dashboard)/home`, `markets`, `markets/[assetId]`, `stocks/[symbol]`, `portfolio`, `history`, `help`, `settings`, `settings/security`, `deposit`, `withdraw`, `demo-devnet`
  - `api/quotes/[symbol]`, `api/analysis/[symbol]`, `api/wallet/solana-balance`, `api/wallet/official-holdings`
- `src/features/` — one folder per screen
  - `buy-stock/` — `buy-stock-page.tsx`, `use-buy-flow.ts`, `quote-service.ts`, `buy-schema.ts`, `components/`
  - `account/`, `landing/`, `home/`, `markets/`, `portfolio/`, `history/`, `deposit-withdraw/`, `settings/`, `help/`, `devnet-demo/`
- `src/components/ui/` — shadcn
- `src/components/layout/` — shell, sidebar, header, language toggle
- `src/components/common/` — shared pieces such as page header and currency input
- `src/lib/`, `src/server/`, `src/i18n/` — helpers, server-only code, and locale setup. Env vars are read from `process.env` and listed in `.env.example`.

## View, hook, and service

```tsx
// src/app/(dashboard)/stocks/[symbol]/page.tsx
const stock = findSupportedStock((await params).symbol);
if (!stock) notFound();
return <BuyStockPage symbol={stock.symbol} />;

// src/features/buy-stock/buy-stock-page.tsx renders useBuyFlow(symbol).
// use-buy-flow.ts calls requestQuotes() from quote-service.ts.
```

The route stays thin. The page renders the current step. The hook owns state, and `quote-service.ts` calls `/api/quotes/[symbol]`.

## Translations

Add the same key to `messages/id.json` and `messages/en.json`. A test fails if the key sets differ.

The language cookie is `NEXT_LOCALE` (`id` or `en`). The header toggle sets it and refreshes the page. There is no locale segment in the URL. With no cookie, the app uses the browser language, then Indonesian.

## shadcn components

```bash
cd apps/web && npx shadcn@latest add <name>
```

Never pass `--overwrite` for `button`, `badge`, `alert`, `input`, `input-group`, or `textarea`.

## Theme tokens

The app is dark green. `primary` is `#b3dc62` and `primary-hover` is `#7fae2c`.

- `background` `#0b100a`, `foreground` `#eaefed`, `card` `#121a10`
- `secondary` / `muted` / `accent` `#192417`, `muted-foreground` `#8fa18c`
- `border` `#233020`, `input` `#3c6f63`, `ring` `#b3dc62`
- `destructive` `#ffaaa1`, `success` `#b3dc62`, `warning` `#f3b544`, `info` `#6fa8ff`
- `brand-subtle` `#26351a`
- `issuer-ondo` `#dda071`, `issuer-ondo-bg` `#322112`, `issuer-ondo-border` `#573b23`

Use classes such as `bg-background`, `bg-card`, and `border-border`. Hex values belong in `src/app/globals.css` or `src/lib/brand-colors.ts`.

## Ringkasan historis GER-14

File baru:

- `.gitignore` (root): dependencies, output build, env lokal, keypair Solana.
- `apps/web/package.json`: manifes workspace `@1stocks/web` (dependency serta skrip npm). Lockfile tetap satu di root repo, bukan di `apps/web`.
- `apps/web/tsconfig.json`, `eslint.config.mjs`, `next.config.ts`: konfigurasi TypeScript, ESLint, dan batas root Turbopack.
- `apps/web/app/layout.tsx`, `app/page.tsx`, `app/globals.css`: layout, metadata, dan halaman bootstrap.
- `apps/web/tests/smoke.test.mjs`: smoke test HTTP menggunakan test runner bawaan Node.
- `apps/web/README.md`: panduan lokal dan ringkasan pengerjaan ini.

Tidak mengubah `AGENTS.md`, `docs/`, `.git/info/exclude`, atau README root yang sudah ada sebelumnya. Konteks lokal tetap diabaikan lewat `.git/info/exclude`.

### Hasil verifikasi lokal

- `npm ci`: berhasil; audit melaporkan 0 vulnerability.
- `npm run lint`: berhasil, 0 warning lint.
- `npm run typecheck`: berhasil.
- `npm run build`: berhasil; `/` di-prerender statis.
- `npm run dev`: berjalan; `http://localhost:3000/` merespons HTTP 200.
- `npm test` terhadap dev: 2/2 test lulus; terhadap `npm start` di port 3100: 2/2 test lulus.
- Pemindaian `.next/static` untuk nama secret, header private key, dan endpoint quote langsung: tidak ada kecocokan (pemeriksaan pola, bukan audit keamanan menyeluruh).
- `agentRules: false` mencegah `next dev` membuat AGENTS.md otomatis; instruksi tim yang sudah ada tetap utuh.
- `git check-ignore -v`: node_modules, .next, .env lokal, id.json, dan treasury-keypair.json terabaikan; `.env.example` tidak diabaikan.
- Ignore lokal `AGENTS.md` dan `docs/adr/` tetap berasal dari `.git/info/exclude`.

Catatan dependency: instalasi ESLint 10 mengeluarkan peer warning dari plugin bawaan `eslint-config-next` yang belum mencantumkan ESLint 10 dalam rentang peer. Dokumentasi Next.js 16.4.6 menyebut kondisi ini secara eksplisit dan mendukung ESLint 10; lint aktual berhasil tanpa workaround atau `--legacy-peer-deps`.

### Commit dasar dan PR pertama

- Branch implementasi: `feat/14-bootstrap-frontend`.
- Saat pengerjaan, checkout belum memiliki commit dan `git ls-remote --heads origin` tidak mengembalikan branch; commit dasar di `main` belum tersedia.
- GER-5 menugaskan Geral membuat commit dasar README di `main`. README root yang sudah ada masih menyebut BNB Chain; perbaikannya tetap lingkup GER-5, bukan diubah diam-diam pada GER-14.
- Commit dan push implementasi dilakukan hanya melalui branch fitur atas permintaan Geral; hash/status aktual dapat diperiksa lewat `git log` dan remote. Tidak ada perubahan/push ke `main`. Pembuatan PR ke `main` menunggu commit dasar GER-5. Karena implementasi dimulai saat repo belum memiliki commit, setelah base tersedia bawa commit implementasi ke branch yang berinduk pada `origin/main` (misalnya cherry-pick), lalu buka PR ke `main` untuk review Rocket dan merge oleh Geral.

Usulan judul PR: `feat(web): bootstrap frontend 1Stocks (#GER-14)`.

Deskripsi PR harus menyertakan tiket GER-14, ADR 0001, daftar perubahan di atas, hasil verifikasi, peer warning ESLint, dan status commit dasar GER-5. Tidak ada keputusan backend/database/wallet/RPC baru dalam perubahan ini.
