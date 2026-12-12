# Transaksi demo dengan Privy Embedded Wallet

Mode ini memakai token mock di Solana Devnet. Setel konfigurasi di server pengujian dengan registry Devnet 1Stocks yang sudah ada. Empat parameter Privy dicantumkan di `apps/web/.env.example`. Flag `PRIVY_DEVNET_SIGNING` bawaan bernilai `false`.

## Konfigurasi Privy

1. Buat satu Additional Signer dan policy Solana khusus lingkungan uji. Simpan App Secret dan authorization key pada secret manager server. Hubungkan signer ke ID dan policy yang sama dengan konfigurasi aplikasi.
2. Batasi policy pada metode `signTransaction` dan program SPL Token, Token-2022, Associated Token Account, serta Memo. Batasi instruksi, mint mock, akun terkait operator, dan nominal maksimum. Backend hanya menyusun pembuatan ATA idempoten, transfer token, mint mock, dan memo. Batas aplikasi Rp10 juta per order beli atau jual dan Rp5 juta per deposit. Penjualan memakai cadangan IDRX operator. Aktifkan policy setelah menguji penolakan instruksi, mint, atau penerima di luar izin serta nominal di atas batas. [Kebijakan Privy untuk Solana](https://docs.privy.io/controls/policies/example-policies/solana)
3. Aktifkan `SOLANA_MOCK_DEVNET=true` dan `PRIVY_DEVNET_SIGNING=true`. Di review pertama, pengguna memberi persetujuan dengan `useSigners().addSigners` pada embedded wallet. Kelola penonaktifan dan rotasi signer di Dashboard Privy. [Additional Signers](https://docs.privy.io/wallets/using-wallets/signers/add-signers)
4. Uji dengan akun uji Privy. Verifikasi deposit mock di Riwayat, beli salah satu token Apple, jual kembali dari saldo yang sama, lalu cocokkan perubahan IDRX, holdings, dan signature di Devnet Explorer. Ulangi dengan quote kedaluwarsa dan sesi wallet berbeda. Tes mode ini memerlukan konfigurasi signer Privy, saldo SOL Devnet operator, dan cadangan IDRX mock yang cukup untuk order jual.

Server memverifikasi JWT, mencocokkan embedded wallet pemilik quote, dan membaca ikatan signer/policy dari Privy sebelum penandatanganan. Server membangun transaksi dari tiket HMAC, memeriksa genesis Devnet serta simulasinya untuk order saham, meminta tanda tangan, lalu memverifikasi pesan dan tanda tangan wallet sebelum memasang tanda tangan operator. Tiket terikat pada blockhash dan kedaluwarsa. Retry tiket yang sama membangun pesan dan signature Solana yang sama. Operator membayar gas. [Penandatanganan REST Privy](https://docs.privy.io/api-reference/wallets/solana/sign-transaction), [Otorisasi permintaan](https://docs.privy.io/controls/authorization-keys/using-owners/sign/direct-implementation)

## Verifikasi

- `npm run check` lulus, termasuk 125 tes otomatis dan build produksi.
- Chromium meluluskan 48 skenario aplikasi setelah satu tes diulang karena koneksi localhost sempat berubah. Dua tes khusus ledger lulus, termasuk deposit, pilihan issuer pada requote, dan replay order AAPLB.
- Pemeriksaan Devnet baca-saja mengembalikan saldo 10.000.000 IDRX mock di wallet uji yang diberikan dan penawaran AAPLx, AAPLon, serta AAPLB. Endpoint order menolak sesi kosong dengan HTTP 401. Status signer mengembalikan HTTP 503 saat konfigurasi Privy tidak tersedia. RPC menerima preflight beli AAPLx dengan nominal Rp1.000.000 dan preflight jual 0,008 saham dengan AAPLx. Preflight memakai simulasi RPC dan tidak mengirim transaksi.
- Tes unit memeriksa isi transaksi beli dan jual, fee payer, jumlah serta alamat akun token, dan penolakan perubahan pesan setelah tanda tangan. E2E dengan signer Privy sungguhan menunggu signer, policy, dan authorization key uji yang aktif.

## Cakupan transaksi

- Saham dengan harga pada 109 simbol snapshot dapat diperdagangkan pada simulasi. Portofolio, riwayat, dan Earn simulasi memakai data browser. APY simulasi mengikuti prototipe. Preview, ledger cookie, dan Devnet mempunyai sumber saldo masing-masing.
- Jual Devnet memakai satu lot issuer per order dan likuiditas IDRX dari operator. Validasi on-chain memeriksa saldo pada saat eksekusi. Beli dan jual tidak menghasilkan operasi ERC-20 karena jalur ini memakai SPL Solana.
- QRIS dan virtual account yang ada adalah instruksi simulasi. Penarikan simulasi tersedia lewat `/withdraw?demo=1`. On/off-ramp IDR sungguhan, eksekusi mainnet, dan KYC/pemeriksaan yurisdiksi produksi memerlukan layanan yang aktif dan persetujuan distribusi yang sudah diverifikasi. Integrasi pembayaran produksi juga memerlukan kesepakatan penyedia IDR, rekonsiliasi settlement, dan verifikasi webhook. [Konfigurasi payout Privy](https://docs.privy.io/financial-flows/transfers/fiat-payouts/setup)

## Membuka demo di lokal dan Vercel

| Keperluan | Konfigurasi dan cara masuk | Sumber saldo dan riwayat |
| --- | --- | --- |
| Uji antarmuka tanpa setup server transaksi | Buka `/deposit?demo=1`, `/stocks/aapl?demo=1`, `/portfolio?demo=1`, dan `/history?demo=1`. | Data simulasi di browser pada origin yang sama. |
| Uji API ledger untuk deposit, beli, dan jual Apple | Setel `MOCK_TRADING=true` dan `SOLANA_MOCK_DEVNET=false`. Tambahkan `MOCK_LEDGER_SECRET` yang stabil pada lingkungan Vercel yang dipakai, lalu redeploy. Buka rute biasa `/deposit`, `/stocks/aapl`, `/portfolio`, dan `/history`. | API ledger dengan cookie bertanda tangan di Vercel. Sesi baru di browser atau domain lain memiliki saldo demo sendiri. |
| Lihat kembali saldo dan posisi dari Devnet | Setel `SOLANA_MOCK_DEVNET=true`, RPC Devnet, mint IDRX mock, registry mint saham, alamat operator, serta keypair operator di server. Izinkan domain deployment di konfigurasi Privy. Untuk wallet dari login eksternal, gunakan mode Devnet standar dengan `PRIVY_DEVNET_SIGNING=false`. Gunakan wallet Solana yang sama dan buka `/portfolio` serta `/history` tanpa parameter demo. | Token account dan transaksi Solana Devnet untuk kombinasi wallet dan mint yang sama. |

Pada pemeriksaan 12 Desember 2026, `stocks-web-alpha.vercel.app` mengembalikan `DEPLOYMENT_NOT_FOUND`. Domain alpha dengan awalan angka `1` masih menayangkan pratinjau. API wallet Devnet mengembalikan `NOT_FOUND` dan kuotasi Apple bersumber dari LI.FI. Konfigurasi serta redeploy proyek alpha diperlukan agar pembelian Devnet dari localhost terlihat. [Deployment alpha](https://1stocks-web-alpha.vercel.app/deposit)

Uji di alpha aktif menyelesaikan deposit simulasi Rp500.000 dan pembelian TSLAx yang tetap terlihat setelah refresh. Uji lokal dengan pola cookie Vercel menyelesaikan deposit, beli AAPLx, jual sebagian lot yang sama, dan replay order jual. Saldo dan lot berubah sesuai hasil API, dan riwayat mencatat ketiga transaksi.
