# Daftar Gap UI untuk Roogry

## Perdagangan mock di Solana devnet

Mode `SOLANA_MOCK_DEVNET=true` memakai saldo dan posisi akun token dari devnet. Satu transaksi memindahkan IDRX Token-2022 ke akun operator dan mencetak token saham uji ke wallet sesuai kuotasi yang dipilih. Operator menandatangani sebagai fee payer dan otoritas mint saham setelah server memverifikasi tanda tangan pembeli pada pesan transaksi yang sama. Blockhash dan ID order tetap sama untuk pengiriman ulang kuotasi yang sama.

IDRX (mock) memiliki 2 desimal. Transaksi mint final menempatkan 10.000.000 IDRX pada wallet `28FQ5wVeihjGnZw93RctyAtUdtBdd6vGXWUkke49mEAw`. Nama dan simbol terbaca dari ekstensi metadata on-chain. [Mint devnet](https://explorer.solana.com/address/3ZpwSH9MRfdAvd1A36p4fFiybyoyzZXJqVP52UdMC9HX?cluster=devnet) · [Transaksi mint](https://explorer.solana.com/tx/2idvFb5u6fThLv75igmrSGAgjiqsGMfLeSvgsSXmxMDVepAKnyKnjcJEk7woHLkHozAMcwm8m4StyNpaSXAivVxd?cluster=devnet)

Otoritas mint adalah operator demo. Otoritas perubahan metadata mengikuti alamat default CLI saat inisialisasi (`3coyVxLQYHdQ6MNQRRdm2KuCABJopxPfo9XuQeosUmf3`). Peninjauan otomatis menolak pemindahan hak perubahan metadata karena memerlukan persetujuan terpisah untuk perubahan kontrol on-chain.

### Perubahan pada flow Roogry

| File dan fungsi | Perubahan dan dampak |
| --- | --- |
| `buy-stock-page.tsx` · `BuyStockPage` dan `BuyStockFlow` | Permintaan profil dan kuotasi mengikuti wallet Solana yang terhubung. Compare mendukung AAPLB melalui tipe di lapisan web, dan review mempertahankan pilihan pengguna. |
| `trade-panel.tsx` · `TradePanel` | Mode devnet menampilkan saldo IDRX dari akun token dan membuka beli saat bursa AS tutup. Kontrol jual dinonaktifkan dalam mode ini sampai ada eksekusi jual on-chain. Status bursa di tab ringkasan tetap mengikuti sesi AS. |
| `order-review.tsx` · `OrderReview`, `use-buy-stock.ts` · `confirm`, dan `purchase-success.tsx` · `PurchaseSuccess` | Review menampilkan tombol konfirmasi beli, sisa masa berlaku kuotasi, dan tindakan sambung ulang bila wallet belum terhubung. Kuotasi kedaluwarsa dapat diperbarui dari Review dengan penerbit dan nominal yang sama. Kartu sukses tampil setelah konfirmasi RPC dan menyediakan tautan transaksi. |
| `activity-tables.tsx` · `ActivityTables` dan `portfolio-page.tsx` · `PortfolioPage` | Posisi memakai akun token aktual. Portofolio menampilkan nama, jumlah, dan estimasi nilai dari bid mock dalam IDRX. Akun token hanya menyimpan kuantitas, sehingga tabel detail menampilkan harga perolehan sebagai tidak tersedia. |
| `account-details.tsx` · `PortfolioWallet` dan `wallet-details.tsx` · `WalletDetails` | Kartu wallet menampilkan IDRX mock di mode devnet. Saldo SOL operator dipakai untuk biaya di server. |

### Konfigurasi dan verifikasi

Konfigurasi lokal berada di `apps/web/.env.local`. Aktifkan `SOLANA_MOCK_DEVNET`, isi `SOLANA_MOCK_IDRX_MINT`, `SOLANA_MOCK_OPERATOR_ADDRESS`, dan masukkan keypair JSON operator melalui `SOLANA_MOCK_MINT_AUTHORITY_KEYPAIR`. `SOLANA_DEMO_TOKEN_REGISTRY` menyediakan tiga mint saham devnet. Setiap persiapan dan pengiriman order memeriksa genesis devnet sebelum memproses transaksi.

RPC devnet menyimulasikan order 1.000.000 IDRX pada wallet tujuan untuk ketiga penerbit. Setiap simulasi menghasilkan saldo 9.000.000 IDRX serta kredit token yang sama dengan kuotasi. Saldo live masih 10.000.000 IDRX hingga pemilik wallet menandatangani pembelian dari aplikasi. Pembelian tercatat melalui tanda tangan transaksi, sedangkan portofolio memuat ulang saldo akun token saat halaman dibuka.

## Catatan mode ledger lokal pada 74a495c

Basis kerja `main` di `cca00942ee9945050da9711b91bb56c176a48537`. PR #58 masih terbuka di `98d102c7e0122f626ea47012828513980141930c`. Kedua perubahan menyentuh `use-buy-stock.ts` dan `.env.example` di bagian yang berbeda. PR juga mengubah compare, review, holdings, history, dan pembentuk profil trading. Integrasi ledger memakai rute profil sebagai adaptor. [PR #58](https://github.com/1Stocks/1stocks/pull/58)

| Elemen | File dan fungsi | Perilaku saat ini | Usulan dan dampak ke flow |
| --- | --- | --- | --- |
| AAPLB bisa dipilih | `buy-stock-page.tsx` · `BuyStockFlow`, `order-review.tsx` · `OrderReview`, `issuer-copy.ts` · `issuerField` dan `reviewRisk` | Review memakai dokumen, deskripsi risiko, dan tipe pembelian untuk AAPLon dan AAPLx. AAPLB tampil sebagai baris tidak tersedia di flow. API mock sudah bisa mengutip dan mencatat AAPLB. | Tambahkan kontrak khusus penerbit mock dan metadata review AAPLB. Compare bisa memilih ketiga penerbit, dan review tetap meneruskan pilihan pengguna. |
| Estimasi saham dan kolom compare | `trade-panel.tsx` · `TradePanel` dan `estimateRow`, `quote-comparison-table.tsx` · `comparisonRows` dan `QuoteComparisonTable`, `order-review.tsx` · `OrderReview` | Panel memperkirakan saham memakai harga referensi. Compare dan review menampilkan jumlah token dan minimum. API sudah menghitung harga semua biaya, saham setara, syarat wajib, slippage, dan kualitas. | Gunakan estimasi kuotasi untuk saham setara di detail dan review. Tampilkan kolom sesuai artefak beserta penanda Dipilih di compare. Urutan dan pilihan penerbit tetap sama. |
| Requote dan konfirmasi ulang | `use-buy-stock.ts` · `loadQuotes` dan `confirm`, `order-review.tsx` · `OrderReview` | Basis punya konfirmasi perubahan harga sebelum compare dan penanganan TTL. Saat harga berubah di review, API mengembalikan `QUOTE_CHANGED` dan `requotePct`, lalu layar memakai error yang sudah ada. | Tambahkan status requote di review, hitung ulang untuk penerbit yang sama dan minta konfirmasi ulang. Ini mencegah perubahan harga atau penerbit tanpa persetujuan. |
| Riwayat dan bahasa status | `activity-tables.tsx` · `ActivityTables` dan `historyStatus`, `history-cards.tsx` dari PR #58 · `HistoryCards` | Tabel basis menampilkan pasangan saham dan label Diproses lalu Berhasil. API profil sudah menyertakan token dan biaya. Kartu PR #58 sudah membaca kedua field tersebut. | Setelah PR #58 tercakup, verifikasi token dan biaya muncul. Selaraskan label Diproses dengan artefak bila disepakati. Dampaknya hanya pada tampilan riwayat setelah order. |
| Label pratinjau dan LI.FI | `order-review.tsx` · `OrderReview`, `purchase-success.tsx` · `PurchaseSuccess`, `compare-step.tsx` · `CompareStep` | Teks lama masih menyebut pratinjau dan LI.FI. Toast mock menyebut pengiriman dan keberhasilan order simulasi. | Tambahkan teks khusus simulasi bila disepakati. Layar review dan sukses tetap di posisi yang sama. |
| Demo saat bursa tutup | `trade-panel.tsx` · `TradePanel` dan `trade-amount.ts` · `assessTrade` | Basis memblokir CTA jika bursa AS tutup. PR #58 sudah menghapus kondisi blokir itu dari penilaian jumlah. Tes browser menyimulasikan kondisi buka dan memakai ledger sebenarnya. | Verifikasi CTA di luar jam bursa saat basis sudah mencakup PR #58. Ini menentukan apakah demo dapat masuk ke compare di luar sesi AS. |
| Portofolio, riwayat global, dan jual gabungan | `portfolio-page.tsx` · `PortfolioPage`, `history-page.tsx` · `HistoryPage`, `use-buy-stock.ts` · `submitTrade` | Halaman global membaca data wallet atau devnet. API `/api/mock/portfolio` menyediakan saldo, posisi, biaya perolehan, dan status. API jual mock bisa mengambil saham dari beberapa penerbit, sedangkan compare dan review yang ada mengasumsikan satu penerbit. | Hubungkan halaman global ke data mock dan tentukan cara menampilkan lot jual gabungan sebelum menghubungkan flow jual. Tab holdings dan riwayat di detail Apple sudah membaca ledger. |

Toggle Rupiah/saham, slider nominal, dan tombol Deposit saat saldo kurang sudah tersedia melalui `TradePanel`. Transaksi deposit dan withdraw UI tetap menjadi pekerjaan terpisah.

## Menjalankan demo

Aktifkan `MOCK_TRADING=true` dan `NEXT_PUBLIC_MOCK_TRADING=true` pada aplikasi lalu jalankan server. Saldo awal Rp5.889.000 memakai angka profil statis. Posisi dan riwayat dimulai kosong. Reset tersedia di `POST /api/mock/reset` saat server berjalan dalam mode pengembangan. Penilaian penerbit, harga, dan jam perdagangan token memakai data simulasi.

Penyimpanan lokal bertahan selama proses server berjalan. Di Vercel, isi `MOCK_LEDGER_SECRET` untuk memakai cookie bertanda tangan lintas request. Aplikasi browser menserialkan penulisan dengan Web Locks bila tersedia. Klien API langsung perlu menserialkan penulisan dan meneruskan cookie terbaru. Cookie lama yang disalin tetap dapat merepresentasikan snapshot lama. ID order disimpan untuk 10 transaksi terakhir, dan operasi baru ditolak sementara jika akan menggusur ID yang masih berlaku.

```sh
npm run test:e2e -w apps/web -- --config playwright.mock-trading.config.ts --project chromium
```

## Migrasi prototipe Luthfi

Basis aplikasi `codex/mock-idrx-ledger` pada `8e7f143`. Referensi desain
`1Stocks/onestocks-prototype` pada `f670f13722230385dfb820ebc0f7e0dbe3a7bcea`.
Daftar QA mengikuti urutan dan nama 21 layar serta 161 state pada
`SCREENS` dan `ST`. Buka `/simulasi` untuk menjalankan alur, atau
`/simulasi/<layar>/<indeks-state>` untuk memuat fixture tertaut. Indeks
dimulai dari nol.

| File dan fungsi | Perilaku saat ini | Usulan / implementasi | Dampak ke flow |
| --- | --- | --- | --- |
| `features/landing/components/landing-footer/landing-footer.tsx`, `LandingFooter()` | Footer menyediakan tautan produk, pasar, dan bantuan. | Tambahkan tautan Simulasi aplikasi ke grup Produk. | Pengunjung dapat memulai alur contoh dari sambutan. |
| `components/layout/app-header.tsx`, `AvatarMenu()` | Menu akun menyediakan pengaturan, bantuan, dan disclaimer. | Tambahkan tautan Simulasi aplikasi. | Pengguna dapat meninjau state desain dari dashboard. |
| Prototipe `onestocks.html`, `execTrade()`; aplikasi `features/buy-stock/use-buy-stock.ts`, `confirm()` | Prototipe langsung mengubah saldo dan holdings di memori. Aplikasi mengonfirmasi kuotasi serta issuer yang dipilih dan meminta tanda tangan wallet dalam mode Devnet. | Port UI simulasi dengan jalur detail → compare → review → sukses, dan tautkan ke rute trading aplikasi untuk Devnet. | Mode Devnet tetap mengikuti masa berlaku kuotasi dan tanda tangan. Portofolio aplikasi memakai token account wallet. |
| Prototipe `onestocks.html`, `V.kyc`, `V.pay`, `V.earn`, `V.export` | Prototipe memakai identitas, instruksi bayar, posisi Earn, dan key contoh. | Tampilkan layar React dengan fixture yang terisolasi. Ekspor key aplikasi memakai komponen Privy yang sudah ada. | Saldo, pembayaran, dan posisi simulasi hanya berubah selama sesi simulasi. |
| Prototipe `onestocks.html`, `ST.markets` | State “Pencarian tanpa hasil” memakai Netflix, sementara katalog terbaru berisi NFLX. | Gunakan pencarian netral yang benar-benar kosong untuk fixture tersebut. | State hasil kosong bisa dilihat dan diuji pada katalog 109 saham. |

## Pemakaian desain di rute utama

| File dan fungsi | Perilaku sebelumnya | Perubahan | Dampak ke flow |
| --- | --- | --- | --- |
| `app/page.tsx`, `LandingRoute()` | Root menampilkan landing Goldify. | Gunakan sambutan Luthfi dengan masuk lewat Privy. Landing editorial tersedia di `/tentang`. | Mulai dari root untuk membuka sesi aplikasi. |
| `components/layout/app-shell.tsx`, `AppShell()`; `components/layout/app-header.tsx`, `AppHeader()` | Header desktop, ticker, dan layout dashboard memakai tampilan awal Roogry. Menu akun membaca SOL jika tidak diberi flag Devnet. | Terapkan tema dashboard Luthfi, navigasi ponsel, dan hubungkan kartu Aset serta menu akun dengan saldo IDRX Devnet. | Navigasi menggunakan URL aplikasi dan saldo mengikuti pemilik wallet yang terhubung. |
| `features/buy-stock/components/stock-detail/stock-detail.tsx`, `StockDetail()` | Chart dan order berdampingan, tab informasi serta riwayat berada setelah kedua kolom. | Tempatkan data saham dan riwayat bersama chart, serta gunakan tema produk pada detail, compare, review, dan sukses. | Handler quote, issuer, masa berlaku, dan konfirmasi Devnet tetap melewati `use-buy-stock.ts`. |
| `features/home/home-page.tsx`, `HomePage()`; `features/home/use-home.ts`, `useHome()`; `features/portfolio/portfolio-page.tsx`, `PortfolioPage()` | Dashboard memakai data Home dan portofolio sudah memiliki pembaca holdings Devnet. | Terapkan komposisi aset Luthfi dan isi versi Devnet dari token account wallet. | Nilai demo awal tidak menggantikan saldo atau holdings Devnet. |
| `features/deposit-withdraw/components/funding-placeholder/funding-placeholder.tsx`, `FundingPage()`; `app/(dashboard)/earn/page.tsx`, `EarnRoute()` | Funding serta Earn menampilkan placeholder singkat. | Tampilkan panel dan status sesuai desain Luthfi. Tambahkan rute instruksi bayar dan onboarding. | Fitur yang belum punya layanan menampilkan status ketersediaan. State dengan transaksi contoh dapat dibuka lewat parameter QA. |

Setiap state QA dapat dibuka melalui rute produk dengan parameter `?state=N`.
Contoh `/home?state=2`, `/stocks/tsla?state=0`, dan
`/deposit/instructions?state=5`. Indeks state merujuk pada layar yang
dipetakan ke rute itu. Tampilan dengan parameter ini menampilkan penanda
simulasi. Rute tanpa parameter memakai sesi, layanan, dan kontrol aplikasi.

`features/history/demo-buy-history.tsx`, `DemoBuyHistory()`, sebelumnya
menampilkan catatan beli Devnet sebagai daftar. Drawer transaksi Luthfi
memakai receipt yang sama untuk membuka status, penerbit, nominal, dan tautan
explorer setelah pembelian. Sumber dan rekonsiliasi receipt tetap dari wallet
yang terhubung.

`features/markets/components/market-filters/market-filters.tsx` (`MarketFilters()`)
dan `mocks/markets.mock.ts` (`getMockMarkets()`) sebelumnya memakai lima
kategori dan inferensi untuk sebagian simbol. Filter utama kini memakai kategori
dan metadata daftar dari snapshot Luthfi jika tersedia. `stockMarketMeta()`
yang dipakai trading, status ketersediaan instrumen, dan quote tetap memakai
sumber aplikasi.

## Landing Goldify dan onboarding pengguna baru

| File dan fungsi | Perilaku sebelumnya | Perubahan | Dampak ke flow |
| --- | --- | --- | --- |
| `app/page.tsx`, `LandingRoute()` | Root membuka sambutan Luthfi. | Pulihkan landing Goldify di root. Sambutan Luthfi tersedia di `/onboarding`. | Pengunjung mulai dari landing sebelumnya. |
| `features/account/privy-session-provider.tsx`, `SessionBridge()` | Login dari root selalu diarahkan ke Beranda. | Gunakan status akun baru dari callback Privy untuk memilih tujuan. | Akun baru melanjutkan penyiapan akun Luthfi. Login akun lama dari landing membuka Beranda. |
| `features/landing/components/landing-entry/landing-entry.tsx`, `LandingEntry()`; `features/onboarding/components/risk-acknowledgment/risk-acknowledgment.tsx`, `RiskAcknowledgment()` | CTA akun yang sudah masuk selalu membuka Beranda. Menyelesaikan layar risiko hanya bernavigasi. | Simpan penanda onboarding yang belum selesai per akun di browser dan hapus setelah konfirmasi risiko. | Pengguna dapat melanjutkan onboarding pada browser yang sama. Penanda hanya mengatur tujuan CTA dan login. |

## Penyelesaian alur onboarding Luthfi

| File dan fungsi | Perilaku sebelumnya | Perubahan | Dampak ke flow |
| --- | --- | --- | --- |
| `features/onboarding/onboarding-page.tsx`, `OnboardingPage()` dan `features/onboarding/welcome-page.tsx`, `WelcomePage()` | Tautan disclaimer di setiap langkah membuka rute dashboard. | Tempatkan satu dialog disclaimer di langkah risiko. Tambahkan transisi kartu dan indikator progres. | Pengguna membaca dokumen lalu melanjutkan dari langkah dan pilihan yang sama. |
| `features/onboarding/components/onboarding-account/onboarding-account.tsx`, `OnboardingAccount()` | Profil menaut ke pengaturan dashboard dan status penyiapan wallet statis. | Tampilkan profil akun di onboarding dengan CTA ke pemeriksaan status AS. Tampilkan tahapan dan status wallet dari sesi Privy. | Profil tetap berada di alur onboarding dan memakai informasi sesi. |
| `features/onboarding/onboarding-page.tsx`, `OnboardingPage()`; `features/onboarding/components/us-status-check/us-status-check.tsx`, `UsStatusCheck()` | Pemeriksaan status AS langsung menampilkan keterangan ketersediaan. | Tampilkan animasi pengecekan lalu hasil simulasi dengan label demo. | Pengguna melihat hasil demo sebelum memilih Lanjut. Kelayakan transaksi tetap mengikuti aturan aplikasi. |
| `features/disclaimer/disclaimer-page.tsx`, `DisclaimerPage()` | Isi disclaimer dirender di halaman legal. | Gunakan komponen isi yang sama di halaman legal dan dialog onboarding. | Pengguna dapat membaca dokumen lengkap di layar risiko. Halaman legal tetap tersedia dari menu aplikasi. |

## Penyelarasan Beranda, Pasar, detail saham, dan Earn

| File dan fungsi | Perilaku sebelumnya | Perubahan | Dampak ke flow |
| --- | --- | --- | --- |
| `features/home/home-page.tsx`, `HomePage()`; `features/home/components/total-assets-card/total-assets-card.tsx`, `TotalAssetsCard()` | Header generik dan kartu kosong terpisah dari ringkasan. | Ikuti sapaan, susunan kartu, dan animasi Luthfi. Tempatkan langkah pertama di dalam Total aset. | Pengguna tetap melihat saldo wallet dari sumber yang sama sambil menemukan jalur deposit dan pasar. |
| `app/api/markets/route.ts`, `GET()`; `app/(dashboard)/stocks/[symbol]/page.tsx`, `StockRoute()` | Saham selain Apple tampil sebagai Coming soon dan profil tanpa kuotasi. | Buka simulasi untuk daftar saham di snapshot Luthfi melalui halaman detail utama. Simpan transaksi demo di browser. | Alur demo memakai dana simulasi dan tetap menuntun pengguna memilih penerbit, meninjau, lalu mengonfirmasi order. Apple tetap memakai alur kuotasi dan transaksi yang ada. |
| `features/buy-stock/components/stock-detail/stock-detail.tsx`, `StockDetail()`; `features/buy-stock/components/stock-detail/components/price-header/price-header.tsx`, `PriceHeader()` | Header menampilkan identitas dan harga tanpa pilihan saham atau kode penerbit. | Susun logo, harga, penerbit dan navigasi pasar seperti Luthfi. Pertahankan widget Area dan Candle milik Jodie serta panel order. | Pengguna bisa berpindah saham dan menjalankan urutan beli yang sama. |
| `features/earn/earn-page.tsx`, `EarnPage()` | Saldo dan APY kosong, estimasi nonaktif. | Gunakan layar Earn Luthfi, APY contoh 2,29%, dan estimasi yang bekerja pada saldo simulasi. | Penambahan ke Earn memakai posisi demo di browser. |
| `components/common/back-link.tsx`, `BackLink()` | Lebar tombol mengikuti grid sehingga teks berada di tengah. | Batasi lebar ke konten dan gunakan perataan awal. | Tautan kembali terlihat di sisi kiri halaman deposit, withdraw dan layar lain yang memakai komponen tersebut. |
| `components/layout/price-ticker.tsx`, `PriceTicker()` | Ticker memberi status Coming soon pada saham selain Apple. | Gunakan seri harga referensi prototipe, logo saham, dan tautan detail. | Saham demo dapat dibuka langsung dari ticker tanpa mengubah kebijakan order Apple. |
| `features/buy-stock/components/purchase-success/purchase-success.tsx`, `PurchaseSuccess()` | Baris tombol kembali ke Beranda berada di tengah layar sukses. | Ratakan kelompok tombol ke kiri. | Tujuan dan urutan aksi pada layar sukses tetap sama. |
| `components/common/stock-logo.tsx`, `StockLogo()` | Komponen avatar baru merender gambar setelah pemuatan di klien. | Render aset logo lokal langsung bersama HTML dan tampilkan inisial untuk simbol tanpa aset. | Logo dapat mulai dimuat saat halaman diterima. |

## Integrasi tampilan main dan PR #58

Basis branch `codex/mock-idrx-ledger` adalah `8e7f143`. GitHub `main` diverifikasi pada `10130ce` dengan basis bersama `cca0094`. Perubahan PR #58 disalin ke working tree agar riwayat dan perubahan lokal bisa dipertahankan.

| File dan fungsi | Perilaku sebelumnya | Perubahan | Dampak ke flow |
| --- | --- | --- | --- |
| `app/globals.css`, tema dashboard dan `components/layout/app-shell.tsx`, `AppShell()` | Scope prototipe menimpa font, palette, dan lebar dashboard. | Gunakan token dan `PageContainer` dari main. Pertahankan navigasi mobile dan konteks wallet aplikasi. | Halaman utama kembali memakai tipografi dan jarak dari main. |
| `features/buy-stock/components/stock-detail/stock-detail.tsx`, `StockDetail()`; `features/buy-stock/components/compare-step/compare-step.tsx`, `CompareStep()` | Layout detail dan perbandingan memakai basis sebelum PR #58. | Gunakan kartu, chart, histori, holdings, pilihan mata uang, logo, dan layout perbandingan dari main. | Validasi dan pilihan issuer tetap berjalan dengan tampilan yang sudah dirapikan. |
| `features/buy-stock/components/order-review/order-review.tsx`, `OrderReview()`; `features/buy-stock/components/purchase-success/purchase-success.tsx`, `PurchaseSuccess()` | Kartu review dan sukses belum memakai versi main. | Gunakan layout main dan sambungkan kembali tombol tanda tangan, refresh kuotasi, serta tautan signature Devnet. | Alur detail → compare → review → sukses tetap tersedia, termasuk untuk mock Devnet. |

## Pemeriksaan saat beli dan deposit IDRX demo

Profil `ProfilePanel()` di `features/settings/components/profile-panel/profile-panel.tsx` menampilkan tanggal lahir, negara, dan status lulus dari fixture pada route biasa. Route biasa akan menampilkan data yang tersedia di akun dan status verifikasi kosong. Skenario dengan parameter `kyc` menampilkan label simulasi. Perubahan ini memisahkan tampilan onboarding demo dari status verifikasi akun pada pengaturan.

`DemoTradingPage()` di `features/simulation/demo-trading-page.tsx` sebelumnya membuka halaman deposit aktif dari konteks prototipe. Tautan deposit akan mengarah ke `/deposit?demo=1` dan memakai komponen pendanaan prototipe. Saldo dan riwayatnya tetap dapat dilihat dari Portofolio dan Riwayat prototipe.

| File dan fungsi | Perilaku sebelumnya | Perubahan | Dampak ke flow |
| --- | --- | --- | --- |
| `features/buy-stock/components/stock-detail/components/trade-panel/trade-panel.tsx`, `TradePanel()`; `features/buy-stock/components/compare-step/compare-step.tsx`, `CompareStep()` | Beli mengambil kuotasi. Penjelasan AI tersedia lewat tombol terpisah. Perbandingan perlu refresh manual. | Tampilkan maskot saat mengambil kuotasi, minta penjelasan AI otomatis untuk kuotasi live bagi sesi yang mendukungnya, dan perbarui estimasi perbandingan selama layar aktif. | Review mengunci issuer dan kuotasi yang dipilih sampai kedaluwarsa. Konfirmasi tetap mengikuti validasi masa berlaku dan tanda tangan yang ada. |
| `features/buy-stock/components/compare-step/components/issuer-terms-table/issuer-terms-table.tsx`, `IssuerTermsTable()` | Daftar syarat mengikuti dua token dengan rute mainnet. | Tampilkan seluruh issuer Apple dan tanda kosong untuk dokumen atau data yang belum tersedia. | Informasi issuer bisa dibandingkan, termasuk ketika satu issuer belum punya kuotasi yang dapat dieksekusi. |
| `features/buy-stock/components/compare-step/components/issuer-terms-table/issuer-terms-table.tsx`, `IssuerTermsTable()` | Baris Dokumen menampilkan tanda kosong untuk AAPLB. | Tautkan prospektus Apple bStocks terbitan BTech Holdings yang disetujui FSRA pada 28 Juli 2026. | Prospektus bisa dibuka sebagai referensi dari layar perbandingan. |
| `features/buy-stock/components/compare-step/components/issuer-terms-table/issuer-terms-table.tsx`, `IssuerTermsTable()`; `features/buy-stock/model/issuer-copy.ts`, `issuerField()` | Instrumen, dividen, dan batasan AAPLB masih kosong. | Isi dari bagian 3.1, 3.2, 3.3, dan 21.3 prospektus Apple bStocks. Tampilkan risiko penerbit di tabel. | Syarat tiap issuer bisa dibaca sebelum memilih kuotasi. |
| `features/buy-stock/components/compare-step/components/quote-comparison-table/quote-comparison-table.tsx`, `QuoteComparisonTable()` | Kartu penawaran hanya menampilkan estimasi unit dan minimum. | Tampilkan harga per token, biaya yang dilaporkan, dan estimasi dampak harga jika kuotasi menyediakan nilainya. | Pengguna bisa membandingkan penawaran sebelum membuka review. |
| `features/buy-stock/use-buy-stock.ts`, `confirm()`; `features/buy-stock/components/order-review/order-review.tsx`, `OrderReview()` | Refresh atau penolakan kuotasi ledger dapat membawa pengguna ke detail dan menghilangkan issuer yang dipilih. | Refresh kuotasi issuer yang sama di layar review, lalu minta konfirmasi pengguna atas kuotasi baru. | Issuer baru dipilih lewat layar perbandingan. |
| `features/home/home-page.tsx`, `HomePage()`; `features/deposit-withdraw/deposit-page.tsx`, `DepositPage()` | Kartu panduan tidak memakai maskot, dan tombol pembayaran nonaktif. | Tambahkan maskot di panduan deposit, lalu buat instruksi QRIS atau virtual account simulasi dan konfirmasi IDRX demo. | Pengguna dapat menyelesaikan deposit demo dan melihat saldo dari sumber yang juga dipakai untuk beli. |
| `server/mock-trading/quote-provider.ts`, `mockQuoteProvider.market()` | Harga demo hanya berubah saat sesi pasar berganti. | Tambahkan gerakan harga kecil dari waktu server untuk kuotasi dan valuasi Devnet. | Perbandingan Devnet bisa memperlihatkan perubahan estimasi. Jumlah keluaran tetap mengikuti kuotasi yang ditandatangani. |
| `features/deposit-withdraw/payment-instructions-page.tsx`, `PaymentInstructionsPage()`; `app/api/home/route.ts`, `GET()` | Instruksi selalu kosong dan Beranda tidak membaca saldo ledger demo. | Tampilkan instruksi simulasi dengan masa berlaku 45 detik di Devnet atau 30 detik di ledger. Gunakan RPC untuk konfirmasi Devnet dan baca saldo ledger untuk Beranda dalam mode ledger. | QRIS dan virtual account hanya referensi demo. Di Devnet wallet menandatangani mint token mock dan server membayar biaya SOL. |

## Konfirmasi transaksi Web2 dan detail saham yang konsisten

| File dan fungsi | Perilaku sebelumnya | Perubahan | Dampak ke flow |
| --- | --- | --- | --- |
| `features/account/privy-session-provider.tsx`, `AuthenticatedSession()` | Login dengan wallet eksternal memilih wallet tersebut untuk transaksi. | Saat mode signer Devnet aktif, gunakan embedded wallet Solana. Minta persetujuan Additional Signer lewat tombol di review atau instruksi deposit. | Akun tetap dapat masuk dengan Google, email, atau wallet. Setelah persetujuan awal, order demo memakai konfirmasi aplikasi. |
| `features/buy-stock/use-buy-stock.ts`, `confirm()`; `features/buy-stock/components/order-review/order-review.tsx`, `OrderReview()` | Review Devnet meminta tanda tangan wallet pada setiap pembelian. | Tambahkan eksekusi backend di balik konfigurasi Devnet dan tampilkan rincian teknis dalam **Detail Tambahan**. | Urutan detail → compare → review → sukses, issuer pilihan, dan kedaluwarsa kuotasi tetap berlaku. |
| `features/buy-stock/components/stock-detail/stock-detail.tsx`, `StockDetail()`; `features/simulation/demo-trading-page.tsx`, `DemoTradingPage()` | Saham Apple dan saham demo punya panel, kontrol pencarian, dan detail yang berbeda. | Gunakan panel dan pencarian saham yang sama di semua detail dengan harga referensi. Tambahkan pintasan Earn per simbol. | Chart Area/Candle dipakai di kedua jalur. Pembelian simulasi, termasuk Apple lewat `?demo=1`, memakai portofolio simulasi. |
| `features/portfolio/portfolio-page.tsx`, `PortfolioPage()`; `features/history/components/transaction-history/transaction-history.tsx`, `TransactionHistory()` | Saldo dan holdings berada dalam dua kartu tanpa total gabungan. Tautan explorer langsung terlihat pada riwayat Devnet. | Tampilkan estimasi total, saldo tersedia, nilai saham, dan aksi funding. Tempatkan alamat serta hash dalam rincian yang tertutup saat dibuka. | Nilai dihitung dari satu sumber per mode. Explorer hanya tersedia untuk transaksi yang memiliki signature. |
| `features/simulation/components/funding/funding.tsx`, `Withdraw()` | Simulasi menarik saldo langsung dari aksi kirim. | Tambahkan dialog review aplikasi di `/withdraw?demo=1` dengan tujuan, biaya, dan nominal diterima. | Saldo demo berubah setelah konfirmasi. Keluar dari mode demo kembali ke status ketersediaan layanan bank aplikasi. |

## Akses mock dan konsistensi kontrol

| File dan fungsi | Perilaku sebelumnya | Perubahan | Dampak ke flow |
| --- | --- | --- | --- |
| `app/api/quotes/[symbol]/route.ts`, `GET()`; `features/buy-stock/use-buy-stock.ts`, `confirm()` | Mode ledger menerima beli di rute saham biasa, sementara kuotasi jual berhenti sebelum eksekusi. | Gunakan adapter kuotasi jual yang sama untuk ledger dan Devnet. Kirim sisi order ke API saat konfirmasi. | Jual pada mode ledger mengurangi lot issuer yang dipilih, menambah saldo, dan menulis riwayat yang dibaca UI. |
| `features/deposit-withdraw/components/funding-placeholder/funding-placeholder.tsx`, `FundingPage()`; `features/home/components/total-assets-card/total-assets-card.tsx`, `TotalAssetsCard()` | Tombol deposit di ringkasan berwarna sekunder. Pratinjau deposit hanya menampilkan aksi pembayaran yang nonaktif. | Gunakan warna primary di Beranda dan tambahkan akses ke simulasi deposit dari halaman pratinjau. | Pengguna bisa masuk ke simulasi dari halaman deposit. Mode ledger dan Devnet tetap lewat rute biasa. |
| `components/common/back-link.tsx`, `BackLink()` | Tombol kembali memakai gaya tautan. | Gunakan ukuran padding dan varian ghost seperti review pembelian. | Kontrol kembali di halaman yang memakai komponen ini tampil konsisten. |

## Navigasi utama dan instruksi deposit

| File dan fungsi | Perilaku sebelumnya | Perubahan dan dampak ke flow |
| --- | --- | --- |
| `components/layout/app-header.tsx`, `AppHeader` dan `AvatarMenu` | Aset berisi daftar tautan, profil berisi wallet dan pemilih simulasi. | Menu Aset menampilkan total, saldo IDRX, portofolio, dan aksi pendanaan. Profil menggunakan grup ikon dan bahasa seperti prototype. Pengaturan dan tautan menu utama tetap dapat dibuka. |
| `components/layout/notification-menu.tsx`, `NotificationMenu` | Menu meminta API notifikasi percobaan yang tidak aktif di alpha. | Menu memakai transaksi terkonfirmasi dari riwayat wallet Devnet dan menyimpan status baca per wallet di browser. Kategori keamanan dan rekening kosong sampai tersedia sumber peristiwa. |
| `features/deposit-withdraw/components/deposit-form/deposit-form.tsx`, `DepositForm`, serta `features/deposit-withdraw/components/payment-instructions/payment-instructions.tsx`, `PaymentInstructions` | Pemilihan bank berupa dropdown. QRIS menggunakan ikon statis. | Pemilihan bank berbentuk kartu. QRIS memiliki pratinjau, countdown, dan animasi pindai. Instruksi bank menampilkan bank dan referensi. Panel proses dan sukses mengikuti status konfirmasi Devnet. UI QRIS dan bank tidak menagih uang. |
| `app/(dashboard)/stocks/[symbol]/page.tsx`, `StockRoute`, serta `features/buy-stock/components/stock-detail/stock-detail.tsx`, `StockDetail` | Saham di luar Apple dan tautan demo masuk ke akun simulasi. | Seluruh saham katalog membuka profil standar. Order Devnet tersedia untuk mint yang sudah dikonfigurasi. Opsi grafik serta flow detail, bandingkan, tinjau, dan konfirmasi Apple tetap tersedia. |
| `features/earn/earn-page.tsx`, `EarnPage` | Posisi dan APY berasal dari akun simulasi di browser. | Layar Earn memakai holdings wallet. Suku bunga dan penyetoran menunggu penyedia Earn. |

Acuan tampilan adalah [main onestocks-prototype](https://github.com/1Stocks/onestocks-prototype/blob/f670f13722230385dfb820ebc0f7e0dbe3a7bcea/onestocks.html).

## Penyesuaian Beranda, Pasar, Trade, Earn, dan Order

| File dan fungsi | Perilaku sebelumnya | Perubahan dan dampak ke flow |
| --- | --- | --- |
| `features/home/home-page.tsx`, `HomePage`, dan `components/total-assets-card/total-assets-card.tsx`, `TotalAssetsCard` | Kartu Earn bergantung pada APY dashboard dan periode aset disembunyikan di Devnet. | Sapaan memakai nama depan saat tersedia. Kartu mengikuti hierarki prototype dan selalu menampilkan Earn. Grafik Devnet menggunakan snapshot per wallet yang diamati browser. |
| `features/buy-stock/components/stock-detail/components/price-header/price-header.tsx`, `PriceHeader` | Seluruh judul menjadi pemicu dropdown. Issuer tersembunyi untuk saham yang bisa diperdagangkan. | Pemicu chevron berdiri sendiri dan chip issuer muncul di bawah nama. Header menampilkan referensi data pasar saat tersedia. Pemilihan issuer dan kuotasi eksekusi tetap ditentukan oleh flow order. |
| `components/layout/app-header.tsx`, `MenuCardItem`, dan `features/history/history-page.tsx`, `HistoryPage` | Order menampilkan tautan teks dan riwayat trading hanya membuka pembelian. | Setiap baris menu punya ikon. Riwayat trading memuat beli dan jual, dengan filter dan baris transaksi mengikuti prototype. |
| `features/earn/earn-page.tsx`, `EarnPage` | Earn hanya menampilkan status penyedia. | Layar memuat ringkasan, proyeksi, risiko, daftar saham, serta alur simpan dan tarik yang dapat dicoba melalui demo Earn. Posisi demo tersimpan di browser dan terpisah dari saldo, holdings, dan riwayat Devnet. |

Deposit dan order Devnet memakai PrivySessionProvider yang sama. Provider kini mendaftarkan RPC HTTP dan WebSocket untuk solana:devnet, sesuai chain yang diminta saat wallet menandatangani transaksi.

## Audit lanjutan prototype

| Area | Sudah di aplikasi | Gap yang masih terbuka |
| --- | --- | --- |
| Beranda, Pasar, Trade | Sapaan, total aset, katalog, ticker, harga referensi Twelve Data, pilihan issuer, grafik area dan candle, bandingkan, review, dan konfirmasi. | Harga Twelve Data tampil sebagai referensi. Katalog di luar mint Devnet yang terdaftar masih bersifat informasional. Prototype juga mempunyai riwayat per saham yang lebih lengkap. |
| Portofolio dan riwayat | Route portofolio menampilkan saldo, nilai Devnet, alokasi per issuer, kepemilikan, dan aksi. Riwayat Devnet membaca transaksi terkonfirmasi. | Modal dan P&L historis memerlukan basis biaya yang dapat direkonsiliasi. Grafik periode portofolio, riwayat Earn, dan dividen belum tersedia. |
| Deposit dan Withdraw | Memilih QRIS atau bank, instruksi, status Devnet, dan kartu sukses dengan animasi ring, centang, dan partikel. | Gateway pembayaran dan payout bank belum tersambung. |
| Earn | Daftar saham diambil dari token account wallet Devnet. Mode demo dihapus dari route utama. | Perlu reserve atau vault penyedia yang menerima mint Devnet 1Stocks sebelum simpan, tarik, APY, auto-invest, dan reward bisa diaktifkan. |
| Login, onboarding, pengaturan, keamanan, bantuan, legal, ekspor | Route utama tersedia untuk layar terkait. | Verifikasi lokasi, KYC, dan status AS masih memerlukan penyedia. Status kepatuhan prototype tidak dipakai sebagai hasil verifikasi pengguna. |

Acuan desain [prototype main](https://github.com/1Stocks/onestocks-prototype/blob/f670f13722230385dfb820ebc0f7e0dbe3a7bcea/onestocks.html).


Marquee bawaan 1Stocks tetap menampilkan tujuh saham. Pasar, Beranda, dan Trade menampilkan penutupan terakhir, perubahan harian, dan tanggal sesi dari Twelve Data dengan cache server lima menit. Efek hijau dan merah mengikuti arah perubahan harga yang diterima dan menghormati preferensi pengurangan animasi. Mode Devnet memakai angka dari prototype Luthfi untuk setiap simbol yang belum memiliki harga penutupan. Sumber prototype tersedia saat angka disorot. Angka contoh bergerak tipis setiap empat detik, terpisah dari kuotasi order. Kuotasi order tetap dari Devnet. Grafik area dan candle mempertahankan integrasi TradingView milik Jodie. Kredensial Twelve Data untuk alpha perlu mencakup hak tayang eksternal. [Ketentuan Twelve Data](https://twelvedata.com/terms)

Di Trade, tombol Maks untuk jual Devnet mengikuti posisi terbesar yang bisa dijual dari satu penerbit. Total kepemilikan tetap ditampilkan. Jika kuotasi gagal karena jumlah saham per penerbit, biaya, atau cadangan IDRX, formulir tetap tersedia agar pengguna bisa memperbaiki jumlah.

Animasi sukses deposit menampilkan cincin, centang, kilau, partikel, dan angka yang bertambah hingga nominal IDRX terkonfirmasi. Preferensi reduced motion menampilkan nominal akhir langsung.

Pemeriksaan read-only pada Devnet memastikan program Kamino Lending aktif dan menemukan nol reserve dengan liquidity mint AAPLx, AAPLon, atau AAPLB uji milik 1Stocks. [Program Kamino Lending](https://github.com/Kamino-Finance/klend) · [Struktur reserve resmi](https://github.com/Kamino-Finance/klend-sdk/blob/master/src/%40codegen/klend/accounts/Reserve.ts)

Prioritas audit berikutnya adalah melengkapi grafik dan basis biaya Portofolio, pencatatan dividen, status webhook QRIS dan bank, serta pendanaan dan penarikan Earn melalui pool yang mendukung mint Devnet. Rekonsiliasi dan status ketersediaan setiap fitur memakai jalur backend masing-masing.
