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
| `order-review.tsx` · `OrderReview`, `use-buy-stock.ts` · `confirm`, dan `purchase-success.tsx` · `PurchaseSuccess` | Tombol review membuka tanda tangan devnet. Kartu sukses tampil setelah konfirmasi RPC dan menyediakan tautan transaksi. Urutan detail → compare → review → sukses dipertahankan. |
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
