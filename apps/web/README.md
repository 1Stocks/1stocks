# 1Stocks web

## Jalankan di WSL

Gunakan Node.js 22 atau lebih baru dan jalankan dari root repo.

```bash
npm ci
npm run dev
```

`apps/web` adalah workspace npm `@1stocks/web`. Dari root, `npm run dev -w apps/web` sama dengan `npm run dev`. Lockfile tetap `package-lock.json` di root repo.

Buka [beranda](http://localhost:3000) atau [halaman Apple](http://localhost:3000/stocks/aapl) dari browser Windows. Perintah dev mengikat server ke `localhost:3000` dan melaporkan konflik jika port itu terpakai.

## Login Privy lokal

Isi `NEXT_PUBLIC_PRIVY_APP_ID` untuk app development di `apps/web/.env` sesuai [template env](.env.example), lalu mulai ulang server. App Client ID bersifat opsional. Jika App ID kosong, halaman Apple menyediakan pratinjau tamu.

- Aktifkan **Google**, **Email**, dan **Wallet** pada pengaturan metode masuk untuk App ID dan App Client yang dipakai. Modal Privy mendeteksi wallet browser Solana dan Ethereum, termasuk Rabby bila ekstensi mengumumkan dirinya ke browser. [Dokumentasi wallet Privy](https://docs.privy.io/authentication/user-authentication/login-methods/wallet)
- Login wallet menggunakan alamat eksternal terverifikasi yang paling baru dipakai. Akun dengan wallet eksternal tidak otomatis mendapat wallet tambahan. Google dan email menyiapkan embedded wallet Solana jika akun belum memiliki wallet. Transfer demo menggunakan embedded wallet Solana yang sudah tersedia.
- Jika app development memakai **Configuration → App settings → Domains → Allowed origins → Web & mobile web**, masukkan `http://localhost:3000` tanpa path. [Dokumentasi allowed origins](https://docs.privy.io/recipes/dashboard/allowed-domains)
- Privy kembali ke halaman tempat login dimulai, yaitu `http://localhost:3000/` atau `http://localhost:3000/stocks/aapl`. Gunakan app development dengan **Allowed OAuth redirect URLs** kosong untuk HTTP lokal. Pengaturan daftar redirect terpisah dari allowed origins dan didokumentasikan untuk URL HTTPS. Pertahankan pengaturan redirect HTTPS pada app produksi. [Dokumentasi allowed OAuth redirects](https://docs.privy.io/recipes/react/allowed-oauth-redirects)

`http://127.0.0.1:3000` adalah origin browser yang berbeda. Pengujian standar memakai `http://localhost:3000`, jadi origin IP loopback tidak perlu didaftarkan. Jika alur lain sengaja menjalankan OAuth melalui IP loopback, konfigurasi origin itu secara terpisah jika didukung dashboard.

## Alpha dan konfigurasi Devnet lokal

Gunakan satu file `apps/web/.env` untuk localhost. Next.js memberi prioritas lebih tinggi pada `.env.local` jika file itu ada. Rahasia RPC atau otoritas mint tetap di lingkungan server.

Untuk memakai wallet dan data yang sama di [alpha](https://1stocks-web-alpha.vercel.app), cocokkan konfigurasi `SOLANA_MOCK_DEVNET`, URL RPC Devnet, registry mint, mint IDRX, operator, dan pengaturan Privy. Profil, saldo, dan riwayat Devnet dibaca melalui API aplikasi pada kedua origin. Konfigurasi alpha terpasang pada deployment alpha.

## Verifikasi

Dari root repo, jalankan unit test, lint, typecheck, dan build.

```bash
npm test
npm run lint
npm run build # Termasuk typecheck.
```

End-to-end tests live in `apps/web/e2e/`. From the repo root:

```bash
npm run test:e2e
```

Playwright builds the app and starts it. See [e2e/README.md](e2e/README.md). `npm test` still runs `test/*.test.ts` only.

## Folder structure

Standards: [../../AGENTS.md](../../AGENTS.md). Full tree: [../../README.md](../../README.md).

- `src/app/` — thin routes + `api/`
- `src/features/<name>/` — `index.ts`, `*-page.tsx`, `use-*.ts`, nested `components/<unit>/`, `model/`
- `src/services/` — `endpoint.constant.ts` (bases) + `*.service.ts`
- `src/types/` — web/API DTOs
- `src/components/`, `src/lib/`, `src/server/`, `src/i18n/`

## View, hook, and service

```tsx
const stock = findSupportedStock((await params).symbol);
if (!stock) notFound();
return <BuyStockPage symbol={stock.symbol} />;
// use-buy-stock.ts → @/services/quote.service → /api/quotes/[symbol]
```

## Translations

Add the same key to `messages/id.json` and `messages/en.json`. A test fails if the key sets differ.

The language cookie is `NEXT_LOCALE` (`id` or `en`). The header toggle sets it and refreshes the page. There is no locale segment in the URL. With no cookie, the app uses the browser language, then Indonesian.

## shadcn components

```bash
cd apps/web && npx shadcn@latest add <name>
```

Never pass `--overwrite` for `button`, `badge`, `alert`, `input`, `input-group`, or `textarea`.

## Theme tokens

The app is dark green. Tokens track the Figcraft **Design System** page in `OneStock.figcraft`.

- `primary` `#b3dc62`, `primary-hover` `#cbe88e`, `primary-foreground` `#0d1608`
- `background` `#0b100a`, `foreground` `#eaefed`, `card` `#121a10`
- `secondary` / `muted` / `accent` `#192417`, `muted-foreground` `#8fa18c`
- `border` `#233020`, `input` `#2c5e54`, `ring` `#b3dc62`
- `destructive` `#f2554f`, `success` `#2bd08f`, `warning` `#dda071`, `info` `#6fa8ff`
- Typography utilities: `text-hero-display` / `text-section-display` (Instrument Serif), `text-big-num` (Sora), `text-mono-num` (JetBrains Mono)
- `brand-subtle` `#26351a`
- `issuer-ondo` `#dda071`, `issuer-ondo-bg` `#322112`, `issuer-ondo-border` `#573b23`

Use classes such as `bg-background`, `bg-card`, and `border-border`. Hex values belong in `src/app/globals.css` or `src/lib/brand-colors.ts`.

## Ringkasan historis GER-14

File baru:

- `.gitignore` (root): dependencies, output build, env lokal, keypair Solana.
- `apps/web/package.json`: manifes workspace `@1stocks/web` (dependency serta skrip npm). Lockfile tetap satu di root repo, bukan di `apps/web`.
- `apps/web/tsconfig.json`, `eslint.config.mjs`, `next.config.ts`: konfigurasi TypeScript, ESLint, dan batas root Turbopack.
- `apps/web/app/layout.tsx`, `app/page.tsx`, `app/globals.css`: layout, metadata, dan halaman bootstrap.
- `apps/web/e2e/`: tes browser Playwright. File smoke HTTP `apps/web/tests/smoke.test.mjs` diganti oleh spec di folder ini.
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

## Harga pasar

Ticker Tape TradingView tampil di navigasi Pasar dan dashboard. Single Ticker mengikuti saham yang dipilih di Trade. Keduanya menampilkan harga referensi USD dengan label tertunda dan atribusi bawaan. Pencarian dan katalog saham tetap dikelola 1Stocks. Kuotasi transaksi dibuat oleh backend Devnet. [Cakupan TradingView](https://www.tradingview.com/widget-docs/markets/north-america/)
