# ADR 0001: Chain, swap provider, dan strategi demo

- **Status:** Diterima — 17 November 2026, keputusan tim: **Solana**
- **Tanggal:** 17 November 2026 (draf usulan BNB Chain pagi hari; keputusan Solana dari Geral/tim pukul 19.47 WIB)
- **Penulis:** Vision (arsitek), disetujui tim lewat Geral

## Konteks

1Stocks adalah platform buat retail Indonesia membeli saham AS yang sudah ditokenisasi, pakai rupiah, tanpa ribet wallet. Kita **tidak menerbitkan token sendiri**. Targetnya orang yang sudah punya saham Indonesia/AS tapi belum familiar dengan on-chain.

Sumber produk: Fireflies "Kelas Rutin #5 - Consult Session #1", 15 November 2026, 19.52 WIB, https://app.fireflies.ai/view/01M7FM7TNYME8SG3W0PEYX6EMM.

**Aturan kelas tidak mewajibkan chain tertentu.** BlockDevId Kelas Rutin Batch 5 (https://blockdev.id/event/kelas-rutin-5): GreenMan|Ron, 26 Oktober 2026, 11.24 WIB, channel Kelas Rutin: proyek bebas, "Blockchain dan AI, atau Web2 dan AI (No Blockchain)". Lagxy, 17 November 2026, 15.52 WIB, menjawab "chain nya di bebasin kah?": "yes, bahkan projectnya ga harus web3". Yang dinilai pitching dan problem solving; demo nilai plus; rubrik belum dibagikan.

Lingkup MVP dari sesi konsultasi: web desktop saja; transaksi hanya Apple (UI boleh menampilkan aset lain); tiga fitur berurutan: (1) aggregator membandingkan token Apple (harga, likuiditas, syarat, dividen, reserve); (2) swap IDR/IDRX → USDC → token saham, UI menampilkan IDR → token Apple; (3) login Google dengan wallet abstraction. Sesi itu belum merencanakan smart contract produksi; AI "decision layer" boleh hanya jadi narasi demo. Data reserve/syarat/dividen = dataset sendiri dari situs issuer (format belum diputus, **belum terverifikasi**). Demo Day Sabtu, 12 Desember 2026 (sisa ±3,5 minggu).

Keputusan tim di grup DM, 16 November 2026 (WIB), yang masih berlaku:

- Geral, 19.56 / 20.02: ekosistem full JS/TS untuk FE/BE di MVP; migrasi belakangan kalau proyek lanjut. Jodie: Next.js untuk FE; Jodie, 20.20: "bisa next sekalian be" — framework backend masih terbuka (Next.js API routes vs layanan Node terpisah, mis. Hono).
- Lutfi, 19.52: monorepo opsional. Jodie, 19.51: oke "kalau memang bisa pipelinenya tetep masing masing" — CI wajib per-app (path-filtered).
- Lutfi, 19.57–20.00, dan Geral, 19.58: token di-mock untuk demo ("semua token ku mock dlu aja ya, biar pas demo bisa di jalanin").
- Lutfi, 20.12: pakai penyedia RPC (Infura/Alchemy disebut). Untuk Solana, penyedia RPC final **belum dipilih**; RPC publik devnet ada untuk development.
- Geral, 19.46: "kalau untuk SC udah pasti pake foundry dkk" — **digantikan** oleh keputusan Solana di ADR ini (Foundry tidak dipakai).

Debat chain, 17 November 2026: Lutfi, 15.40 WIB: "Tokenize stocks Paling banyak di SOL", "IDRX ada di SOL juga". Keputusan akhir (Geral, 17 Nov 2026, 19.47 WIB): **"keputusan nya pakai solana"**.

### Temuan riset (dicek 17 November 2026, sumber primer)

**Token Apple di Solana mainnet**

| Token | Mint Solana | Program / desimal | Status | Sumber |
|---|---|---|---|---|
| AAPLx (xStocks, Backed Assets) | `XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp` | Token-2022, 8 desimal | Terverifikasi (API issuer + RPC mainnet) | [xStocks API](https://api.xstocks.fi/api/v2/public/assets/AAPLx), [Solscan](https://solscan.io/token/XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp) |
| AAPLon (Ondo Global Markets) | `123mYEnRLM2LLYsJW3K6oyYh8uP1fngj732iG638ondo` | Token-2022, 9 desimal | Terverifikasi (CSV resmi Ondo + RPC mainnet) | [Ondo addresses](https://docs.ondo.finance/addresses.md) → CSV "Ondo GM Tokens", [Solscan](https://solscan.io/account/123mYEnRLM2LLYsJW3K6oyYh8uP1fngj732iG638ondo) |
| AAPLB (Binance bStocks) | — | — | **Tidak ada di Solana.** Hanya BNB Smart Chain (`0x431a3BEE82E2ca41e49895cbECE5bB0F76A89b7A`) | [BscScan](https://bscscan.com/token/0x431a3bee82e2ca41e49895cbece5bb0f76a89b7a), [CoinGecko](https://www.coingecko.com/en/coins/apple-bstocks-tokenized-stock) (chain: BNB saja); pencarian Jupiter Token API tidak menemukan AAPLB |

Catatan teknis token real:

- AAPLx dan AAPLon memakai **Token-2022** dengan extension `transferHook`, `defaultAccountState`, `pausableConfig`, `scaledUiAmountConfig`, `confidentialTransferMint` (AAPLx juga `permanentDelegate`). Artinya transfer bisa ditolak hook issuer, akun bisa default-frozen, dan saldo tampil memakai multiplier (dividen/corporate action). Dicek via `getAccountInfo` ke `api.mainnet-beta.solana.com`.
- Banyak token palsu/meme bertiker "AAPL" di Solana. Registry token **wajib whitelist mint**, jangan cari berdasarkan simbol.
- Ada token lain bertanda verified di Jupiter: "AAPL — Apple - Backpack Securities" `AAPLEDt8RpzPgXyhvFzkMBofvFSQw9gpeMCoUdPdLnB8`. Issuer, struktur, dan eligibility-nya **belum terverifikasi**; kandidat pengganti AAPLB jika tim mau tetap membandingkan tiga token.

**IDRX di Solana**: mint `idrxZcP8xiKkYk6XGD4uz1dxEYCWSgKDHqgjsBbwDur`, **2 desimal** (unit terkecil 0,01 IDRX), SPL Token klasik. Mint lama `idrxTdNftk6tYedPv2M7tCFHBVCpk5rkiNRd8yUArhr` sudah deprecated — jangan dipakai. Sumber: [IDRX docs](https://docs.idrx.co/introduction/supported-chain-and-contract-address.md); desimal dan program dicek ulang via RPC mainnet.

**USDC di Solana**: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`, 6 desimal (tercantum di xStocks API sebagai stablecoin issuance/redemption AAPLx).

**Quote aggregator (panggilan nyata, 17 Nov 2026 malam WIB)**

- **Jupiter** (keyless, `lite-api.jup.ag/swap/v1/quote`), semua HTTP 200:
  - 10 USDC → 0,02833785 AAPLx (rute USDC→SOL→AAPLx via ZeroFi + Orca Whirlpool, price impact ~0%) → ±$353/AAPLx.
  - 10 USDC → 0,026067229 AAPLon (Meteora DLMM, **price impact ±7,8%**) — likuiditas AAPLon di Solana sangat tipis (Jupiter Token API: liquidity ±$1,2 rb vs AAPLx ±$627 rb).
  - 160.000 IDRX → 8,730356 USDC (Orca Whirlpool, price impact ±0,003%).
- **LI.FI** (`li.quest/v1/quote`, `fromChain=SOL`, tanpa key, 2 panggilan): USDC → AAPLx dan IDRX → AAPLx **didukung** (tool: Titan); 160.000 IDRX → ±0,02467627 AAPLx. Respons memuat "LIFI Fixed Fee"; nominal fee **belum dicatat/terverifikasi**. LI.FI menandai IDRX `unverified`.
- Batas: LI.FI tanpa key 75 `/quote` per 2 jam ([docs](https://docs.li.fi/api-reference/rate-limits)); LI.FI tidak mendukung testnet ([docs](https://docs.li.fi/sdk/testing-integration)). Jupiter keyless 0,5 RPS, free API key 1 RPS, jendela 60 detik ([rate limits](https://developers.jup.ag/docs/portal/rate-limits.md), [plans](https://developers.jup.ag/docs/portal/plans.md)). Docs Jupiter sekarang merekomendasikan Swap API V2 (`/order` + `/execute`) di `api.jup.ag`; endpoint `swap/v1/quote` di `lite-api` masih jalan saat dicek, tapi umur dukungannya **belum terverifikasi**.

**Wallet abstraction (login Google) di Solana**

- Privy: React SDK `@privy-io/react-auth` dengan peer dependency `@solana/kit`; mendukung cluster mainnet, devnet, testnet ([installation](https://docs.privy.io/basics/react/installation.md), [Solana networks](https://docs.privy.io/basics/react/advanced/configuring-solana-networks.md)). Gratis sampai 499 MAU ([pricing](https://www.privy.io/pricing)).
- Web3Auth (sekarang "Embedded Wallets" by MetaMask): ada panduan integrasi Solana ([docs](https://docs.metamask.io/embedded-wallets/connect-blockchain/solana/)). Gratis 1.000 MAW ([pricing](https://web3auth.io/pricing.html)).
- Dynamic tetap dicoret ($249/bulan untuk mode live).

**Devnet**

- Token mock dibuat dengan `spl-token create-token` / `create-account` / `mint` ([SPL Token docs](https://spl.solana.com/token)) atau `@solana/spl-token` (npm v0.4.15 saat dicek).
- Faucet resmi devnet ([faucet.solana.com](https://faucet.solana.com)): tier yang tampil 2 request per 8 jam, maks 5 SOL per request. Cukup untuk deploy mint + fee transaksi demo, tapi jangan andalkan airdrop dadakan di hari demo.
- Aggregator (Jupiter/LI.FI) tidak punya devnet untuk token-token ini → eksekusi demo harus mock.

**Kepatuhan**: Indonesia tidak tercantum di daftar negara terlarang xStocks ([dokumen](https://assets.backed.fi/legal-documentation/restricted-countries)) maupun di halaman eligibility Ondo ([docs](https://docs.ondo.finance/ondo-stocks/eligibility.md)); keduanya melarang US persons, dan Ondo berhak menolak atas diskresi sendiri. Regulasi OJK **belum diriset**.

## Opsi yang dipertimbangkan

| Opsi | Token Apple + IDRX | Aggregator | Catatan |
|---|---|---|---|
| **Solana (dipilih)** | AAPLx, AAPLon, IDRX ada; AAPLB tidak ada | Jupiter (quote terverifikasi untuk semua rute MVP); LI.FI juga mendukung | Likuiditas AAPLx terkuat; saham tertokenisasi paling banyak di Solana (argumen Lutfi). Program on-chain butuh Rust/Anchor, tapi MVP bisa tanpa program custom |
| BNB Chain (ditolak) | AAPLx, AAPLon, AAPLB, IDRX ada semua | LI.FI, rute IDRX → USDC → `AAPL*` terverifikasi | EVM, cocok dengan Foundry dan materi kelas |

**Kenapa BNB Chain ditolak:** BNB sebenarnya satu-satunya chain yang memuat ketiga token Apple plus IDRX, dan cocok dengan Foundry/Solidity serta materi kelas. Tim tetap memilih Solana dengan argumen Lutfi (17 Nov, 15.40 WIB): saham tertokenisasi paling banyak di Solana dan IDRX juga ada di sana; riset mengonfirmasi likuiditas AAPLx di Solana kuat dan IDRX Solana ber-2 desimal (lebih mudah diolah daripada 0 desimal di BSC). Beban utama Solana, yaitu Rust/Anchor, bisa dihindari di MVP karena swap demo tidak butuh program custom (lihat Keputusan #4), dan hilangnya AAPLB ditangani di level data, bukan dengan pindah chain.

(Ethereum dan Arbitrum sudah gugur di riset sebelumnya: tidak memenuhi kombinasi token + IDRX, gas Ethereum mahal.)

## Keputusan

1. **Chain: Solana.** Mainnet untuk data harga/quote nyata (read-only); **devnet** untuk semua eksekusi demo. Foundry/Solidity **tidak dipakai**.
2. **Token yang bisa dibeli di MVP: AAPLx (utama) dan AAPLon.** AAPLB tetap tampil di aggregator sebagai **data pembanding saja** (sumber: data publik BNB, label "tidak tersedia di Solana / tidak bisa dibeli di 1Stocks"). Alternatif: ganti AAPLB dengan token Backpack — **butuh keputusan tim dan verifikasi issuer dulu**.
3. **Quote: `JupiterAdapter` sebagai provider utama**, dipanggil hanya dari backend; `LiFiAdapter` opsional sebagai pembanding/cadangan. Alasan: Jupiter native Solana, rute USDC→AAPLx, USDC→AAPLon, IDRX→USDC sudah terverifikasi, limit keyless/free key lebih longgar untuk polling cache dibanding 75/2 jam LI.FI. Cache tetap wajib. Pakai API key gratis Jupiter (disimpan sebagai env var, bukan di repo) untuk 1 RPS.
4. **Eksekusi swap demo: tanpa program Anchor custom (default).**
   - Buat token mock di devnet dengan SPL Token klasik: `mIDRX` (2 desimal), `mUSDC` (6), `mAAPLx` (8), `mAAPLon` (9) — desimal disamakan dengan token aslinya.
   - `MockSwapAdapter` di backend: user mengirim `mIDRX` ke treasury (ditandatangani wallet Privy/Web3Auth user), backend memverifikasi transaksi on-chain lalu mengirim `mAAPLx`/`mAAPLon` dari **keypair treasury devnet** dengan rasio dari quote mainnet yang di-cache. Leg USDC boleh hanya ditampilkan di UI.
   - Treasury memegang mint authority token mock. **Private key treasury tidak pernah di-commit**; hanya disimpan di env/secret manager hosting, dan hanya keypair devnet.
   - **Program Anchor (mock swap/escrow on-chain) = stretch goal** di `programs/`, hanya dikerjakan kalau fitur inti selesai lebih awal. Tidak jadi syarat demo.
5. **Satu interface, adapter dipilih lewat config:** `JupiterAdapter` / `LiFiAdapter` (quote real, mainnet, di-cache) dan `MockSwapAdapter` (eksekusi devnet). Frontend tidak boleh tahu adapter mana yang aktif. Interface tetap chain-agnostic supaya chain lain bisa ditambah nanti.
6. **Cache harga wajib.** Halaman tidak boleh memanggil Jupiter/LI.FI per page load. Usulan TTL awal 30–60 detik (angka final **belum diputus**).
7. **Desimal eksplisit:** semua nominal diproses sebagai integer base unit (`bigint`) per mint: IDRX 2, USDC 6, AAPLx 8, AAPLon 9. Aturan pembulatan ditulis eksplisit. Untuk token real, perhatikan `scaledUiAmountConfig` (saldo tampil ≠ raw amount).
8. **Wallet abstraction: Privy atau Web3Auth**, keduanya mendukung Solana + login Google dan muat di kuota gratis. Pilihan final masih terbuka (usulan: Privy, karena SDK React/`@solana/kit` dan dukungan devnet terdokumentasi jelas — **belum diputus tim**).
9. **Library client:** `@solana/kit` (generasi baru web3.js) atau `@solana/web3.js` v1 + `@solana/spl-token`. Ikuti yang dibutuhkan SDK wallet terpilih; jangan campur dua-duanya tanpa alasan.

## Akibat

**Positif**

- Ekosistem saham tertokenisasi dan likuiditas AAPLx terkuat; IDRX tersedia dengan 2 desimal.
- Tidak wajib menulis Rust di jalur kritis MVP: token mock pakai SPL Token program yang sudah ada, swap demo di backend TS.
- Quote Jupiter gratis dan cukup untuk cache; LI.FI jadi cadangan.
- Biaya transaksi devnet nol (SOL faucet), fee mainnet Solana murah kalau nanti ada opsi transaksi kecil.

**Negatif**

- Perbandingan tiga token tidak lengkap on-chain: AAPLB hanya ada di BNB, jadi hanya tampil sebagai data.
- AAPLon di Solana sangat tidak likuid (price impact ±7,8% untuk $10) — UI harus menampilkan price impact, jangan cuma harga.
- Token real memakai Token-2022 + transfer hook/default-frozen account: integrasi mainnet sungguhan nanti lebih rumit daripada mock (butuh ATA Token-2022, mungkin syarat issuer).
- Tooling kelas (Foundry/Solidity) tidak terpakai; materi Solana harus dipelajari sendiri.
- Eksekusi swap di Demo Day bukan transaksi token Apple/IDRX sungguhan.
- Model treasury terpusat untuk mock = trust ke backend; harus dijelaskan jujur sebagai mock saat demo.
- Ketergantungan pada Jupiter (perubahan API: `lite-api`/v1 → V2, rate limit).

## Belum terverifikasi / risiko

- Umur dukungan endpoint Jupiter `lite-api.jup.ag/swap/v1/quote`; docs mengarahkan ke Swap API V2 `api.jup.ag` (`/order`). Tim sebaiknya langsung pakai yang direkomendasikan docs.
- Nominal "LIFI Fixed Fee" dan fee integrator lain.
- Eligibility pengguna Indonesia untuk membeli/menerima AAPLx dan AAPLon (transfer hook bisa menolak alamat tertentu); dokumen issuer tidak melarang Indonesia, tapi blocklist operasional **belum terverifikasi**.
- Issuer dan struktur token "Apple - Backpack Securities".
- Regulasi OJK: belum diriset. Jangan klaim produk ini legal di Demo Day.
- Batas faucet devnet bisa berubah; tier lain (mis. login GitHub) **belum dicek**.
- Penyedia RPC Solana untuk demo (Helius/QuickNode/Alchemy/RPC publik) belum dipilih; keandalan RPC publik devnet saat demo belum dicek.
- Format dataset reserve / syarat / dividen belum diputus.
- Opsi transaksi kecil di mainnet sebagai alternatif mock: dana, UX, dan risiko belum dikaji.

## Sumber

- Consult Session #1, 15 Nov 2026, 19.52 WIB: https://app.fireflies.ai/view/01M7FM7TNYME8SG3W0PEYX6EMM
- Halaman resmi Batch 5: https://blockdev.id/event/kelas-rutin-5
- GreenMan|Ron, channel Kelas Rutin BlockDev, 26 Okt 2026, 11.24 WIB; Lagxy, 17 Nov 2026, 15.52 WIB
- Grup DM tim, 16 Nov 2026, ±19.46–20.20 WIB; Lutfi, 17 Nov 2026, 15.40 WIB; keputusan Geral, 17 Nov 2026, 19.47 WIB
- AAPLx (xStocks API): https://api.xstocks.fi/api/v2/public/assets/AAPLx
- AAPLx Solscan: https://solscan.io/token/XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp
- Ondo addresses + CSV Ondo GM Tokens: https://docs.ondo.finance/addresses.md
- AAPLon Solscan: https://solscan.io/account/123mYEnRLM2LLYsJW3K6oyYh8uP1fngj732iG638ondo
- AAPLB BscScan: https://bscscan.com/token/0x431a3bee82e2ca41e49895cbece5bb0f76a89b7a ; CoinGecko: https://www.coingecko.com/en/coins/apple-bstocks-tokenized-stock
- IDRX chain & alamat: https://docs.idrx.co/introduction/supported-chain-and-contract-address.md
- Solana RPC mainnet (cek mint, program, desimal, extension): https://api.mainnet-beta.solana.com
- Jupiter rate limits: https://developers.jup.ag/docs/portal/rate-limits.md ; plans: https://developers.jup.ag/docs/portal/plans.md ; index docs: https://dev.jup.ag/llms.txt
- LI.FI quote API: https://li.quest/v1/quote ; rate limits: https://docs.li.fi/api-reference/rate-limits ; testing: https://docs.li.fi/sdk/testing-integration
- Privy: https://docs.privy.io/basics/react/installation.md ; https://docs.privy.io/basics/react/advanced/configuring-solana-networks.md ; https://www.privy.io/pricing
- Web3Auth / MetaMask Embedded Wallets Solana: https://docs.metamask.io/embedded-wallets/connect-blockchain/solana/ ; https://web3auth.io/pricing.html
- SPL Token: https://spl.solana.com/token ; faucet devnet: https://faucet.solana.com ; Anchor: https://www.anchor-lang.com/docs/installation
- xStocks restricted countries: https://assets.backed.fi/legal-documentation/restricted-countries
- Ondo eligibility: https://docs.ondo.finance/ondo-stocks/eligibility.md