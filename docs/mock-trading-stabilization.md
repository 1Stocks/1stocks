# Stabilisasi flow utama 1Stocks

Audit dilakukan pada working tree branch `codex/mock-idrx-ledger` dengan basis `8e7f143`. Perubahan UI yang menyentuh alur Roogry dicatat di [Daftar Gap UI](mock-trading-ui-gaps.md).

## Sumber data

| Mode | Saldo dan posisi | Riwayat |
| --- | --- | --- |
| Prototipe | Akun simulasi di browser. Akses lewat skenario prototipe, `/deposit?demo=1`, dan `/portfolio?demo=1`. | Catatan simulasi akun yang sama melalui `/history?demo=1`. |
| Mock ledger | Ledger server yang diakses dari sesi browser yang sama di Beranda, kuotasi Apple, dan Portofolio. | Entri deposit dan order dari ledger tersebut. |
| Solana Devnet | Token account wallet aktif untuk mint IDRX dan saham dummy yang terdaftar. | Transaksi Devnet yang terkonfirmasi, dengan status pending atau gagal dari receipt browser untuk wallet yang sama. |

Jika kedua flag simulasi server diaktifkan, mode Devnet mendapat prioritas. Mode pratinjau standar masih memiliki alur kuotasi indikatif dan demo Devnet lama yang dikonfigurasi terpisah.

## Perubahan dan pemeriksaan

- Tabel issuer Apple menampilkan syarat, dividen, pembatasan, dan risiko AAPLB berdasarkan §3.1–3.3 dan §21.3. [Prospektus Apple bStocks](https://www.adgm.com/globalassets/market-disclosure/content/prospectus/btech-holdings-prospectus---28-july---apple-bstocks_07_28_2026_11-44-18.pdf)
- Perbandingan menampilkan harga efektif per token, biaya yang dilaporkan, dan slippage simulasi atau selisih antara estimasi dan minimum dari kuotasi. Analisis AI memverifikasi snapshot bertanda tangan server yang diterima layar perbandingan. Model memakai snapshot itu sebagai evidence. Mode simulasi memakai penilaian agregator.
- Review mempertahankan issuer ketika kuotasi kedaluwarsa atau perlu dihitung ulang. Pengguna meninjau kuotasi baru sebelum mengonfirmasi. Pesan khusus tersedia ketika kuotasi untuk issuer itu belum ada.
- Deposit Devnet mengikat tiket ke sesi dan memeriksa tanda tangan wallet tujuan. Server memvalidasi cluster dan mengenali ulang signature dari transaksi yang sama. Riwayat membaca perubahan saldo token dari transaksi tersponsor yang terkonfirmasi dan menggunakan signature sebagai identitas.
- Audit login dan onboarding mencakup jalur akun baru, akun lama, status gagal, dan lanjut setelah refresh menggunakan sesi fixture.
- Profil biasa hanya menampilkan identitas yang tersedia dari sesi, dengan status verifikasi kosong jika belum ada hasil. Parameter `kyc` menampilkan skenario berlabel simulasi.

## Hasil pengujian aplikasi

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run check` | Lulus format, lint, 124 tes unit, TypeScript, dan build. |
| Chromium, mode preview | 81 lulus pada percobaan pertama, 1 lulus setelah retry, 3 dilewati sesuai konfigurasi suite. |
| Chromium, mode mock ledger | 2 lulus. Termasuk deposit, requote dengan issuer tetap, pembelian, pembaruan Portofolio dan Riwayat, serta replay tiket AAPLB. |
| Chromium, viewport ponsel | QRIS Rp500.000 dan virtual account Mandiri Rp1.000.000 dikreditkan sesuai nominal. Refresh mempertahankan receipt dan pilihan AAPLon saat perbandingan diperbarui. |
| Chromium, salin alamat wallet | Tes yang sempat perlu satu retry lulus 4 dari 4 saat dijalankan ulang. |

## Verifikasi Solana Devnet

Smoke test membuat wallet uji baru. Deposit menambah 100.000 IDRX mock. Pembelian AAPLx memotong 50.000 IDRX dan jumlah token yang tercatat di Portofolio sama persis dengan keluaran kuotasi. Saldo akhir 50.000 IDRX. Pengiriman ulang kedua transaksi menghasilkan signature yang sama. Riwayat on-chain memuat satu deposit dan satu pembelian untuk alamat itu.

API localhost mengembalikan saldo, posisi, dan kedua entri riwayat untuk alamat uji. Pembacaan saldo dan posisi untuk alamat pembanding mengembalikan saldo nol dan portofolio kosong.

- [Wallet uji di Solana Devnet](https://explorer.solana.com/address/D3H4bTuwbMUMsCHo4MAEAwYm6HEoWKoAntnK1VyVgxLF?cluster=devnet)
- [Transaksi deposit](https://explorer.solana.com/tx/49tTteFV1F7Sh7Lie7jNqyBDVSDNnpPZwB53SBHH95KbskFfMedXKvEUxdtRCnRMt43KZf1LCHgUiA1Pw7LhykZW?cluster=devnet)
- [Transaksi pembelian AAPLx](https://explorer.solana.com/tx/4YTw6Y8Bv7AAHixppP5uE3yQTQpApxoZqgMSkQE3GbxEjsMki6Zi4zkasgVt3rr1fpQ8G2JeKC2dadqrseXdjpjP?cluster=devnet)

Untuk mengulangi verifikasi dari `apps/web` dengan konfigurasi Devnet yang sudah lengkap, jalankan:

```bash
RUN_1STOCKS_DEVNET_SMOKE=true node --conditions=react-server --env-file=.env.local --import tsx scripts/smoke-mock-devnet.ts
```

## Keterbatasan

- Smoke test on-chain memakai wallet uji sementara dan memanggil fungsi server. Login Google dan dialog tanda tangan wallet Privy tidak digunakan untuk transaksi tersebut. Browser memakai sesi fixture untuk pengujian otomatis dan tidak mengirim transaksi jaringan.
- Analisis AI diuji dengan respons fixture dan validasi snapshot di server. OpenAI dan penyedia kuotasi live tidak dipanggil selama audit.
- Browser Mobile Safari tidak bisa diluncurkan di host pengujian karena dependensi sistem WebKit belum tersedia. Pengujian browser transaksi memakai Chromium.
- QRIS dan virtual account melakukan simulasi pembayaran. Mode Devnet menggunakan harga, biaya, dan slippage simulasi.
- Riwayat Devnet memeriksa 30 signature terakhir pada alamat wallet dan memuat hingga 10 transaksi 1Stocks yang cocok. Receipt browser yang lebih lama tetap dapat ditampilkan. Ledger demo memiliki riwayat terbatas sesuai penyimpanan yang sudah ada.
- Penjualan di layar Apple belum didukung oleh mode ledger dan Devnet. Rute kuotasi di kedua mode mengembalikan status tersebut tanpa berpindah ke penyedia kuotasi pratinjau.
