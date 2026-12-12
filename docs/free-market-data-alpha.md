# Data saham AS untuk alpha publik

Riset 12 Desember 2026. Untuk anggaran nol, widget resmi tetap menjadi opsi untuk data pasar yang dilihat pengunjung. Dari opsi yang diperiksa, belum ada API tanpa biaya yang terverifikasi siap memasok harga saham AS terkini ke tabel, header, dan ticker buatan 1Stocks dengan izin tayang publik.

## Widget gratis

- **TradingView.** Ticker Tape dan Single Ticker bisa disematkan dengan atribusi bawaan. Daftar pasar khusus widget mencatat Cboe One tertunda untuk Nasdaq, NYSE, dan NYSE Arca. FAQ widget tidak menetapkan durasi penundaan dan paket akun berbayar tidak mengubah feed widget. TradingView tidak menyediakan API atau ekspor data widget untuk mengisi UI 1Stocks. [Widget TradingView](https://www.tradingview.com/widget/) · [Cakupan widget](https://www.tradingview.com/widget-docs/markets/north-america/) · [FAQ data](https://www.tradingview.com/widget-docs/faq/data/) · [Ketentuan atribusi](https://www.tradingview.com/policies/)
- **OpenTrader.** Quote, Ticker Tape, Mini Chart, dan Chart gratis disematkan di situs mana pun tanpa akun atau API key, dengan kredit bawaan. Harga saham dan ETF AS tertunda 15 menit. Izin yang dipublikasikan mencakup embed, dan halaman widget tidak menawarkan API kuotasi atau menjanjikan interval refresh. [Dokumentasi embed OpenTrader](https://opentrader.markets/embed.html)

## API untuk UI 1Stocks

| Penyedia | Akses dan izin |
| --- | --- |
| Twelve Data Basic | 8 kredit/menit dan 800/hari untuk penggunaan internal tanpa tampilan. `/quote` berbiaya satu kredit per simbol. Tayang eksternal memerlukan izin yang mencakup penggunaan tersebut. [Paket Basic](https://twelvedata.com/pricing) · [Dokumentasi kuotasi](https://twelvedata.com/docs/market-data/quote) · [Ketentuan penggunaan](https://twelvedata.com/terms) |
| Finnhub | Menyediakan API kuotasi saham dengan batas umum 30 panggilan/detik di samping kuota paket. Paket personal memerlukan persetujuan tertulis untuk membagikan data maupun hasil olahannya. [Dokumentasi Finnhub](https://finnhub.io/docs/api) · [Ketentuan penggunaan](https://finnhub.io/terms-of-service) |
| Alpaca Basic | IEX real-time, hingga 30 simbol WebSocket dan 200 permintaan data historis/menit. Alpaca melarang redistribusi data API. [Paket Alpaca](https://docs.alpaca.markets/us/docs/about-market-data-api) · [Kebijakan redistribusi](https://alpaca.markets/support/redistribute-alpaca-api) |
| IEX TOPS tertunda | IEX mengizinkan redistribusi lanjutan untuk data tertunda minimal 15 menit tanpa biaya dari bursa. Feed langsungnya real-time dan berbayar. Akses feed tertunda bergantung pada pemasok yang dapat mengenakan biaya sendiri. [Jadwal biaya IEX](https://www.iex.io/resources/trading/fee-schedule#market-data-fees) |
| Finazon US Equities Basic | Kandidat berbayar jika UI perlu menerima harga. Penyedia mencantumkan hak tayang dan redistribusi, harga mulai US$19/bulan, serta feed intraday dari sebagian aktivitas pasar. [Dataset dan harga Finazon](https://finazon.io/dataset/us_stocks_essential) |

## Implikasi untuk 1Stocks

Pertahankan grafik detail TradingView dalam USD. Komponen [grafik detail](../apps/web/src/features/buy-stock/components/stock-detail/components/stock-overview/components/symbol-overview-chart/symbol-overview-chart.tsx) sudah memakai Symbol Overview untuk area dan Advanced Chart untuk candlestick. Untuk tampilan publik, pertahankan atribusi resmi dan beri label **Data tertunda** pada widget saham. Gunakan harga kuotasi berizin dan kurs USD/IDR bertimestamp jika UI perlu menampilkan estimasi rupiah. UI harga memakai komponen asli. Twelve Data menyediakan harga penutupan dan perubahan dari sesi yang sudah selesai. Cache tetap menyajikan penutupan terakhir yang berhasil diterima ketika refresh sementara gagal. Di Devnet, simbol yang terdaftar di data contoh 1Stocks dapat memakai angka dari prototype Luthfi ketika harga penutupan belum tersedia. Sumber prototype tampak saat angka disorot. Angkanya mengikuti pola gerak terbatas dan tidak dipakai sebagai kuotasi transaksi. Grafik TradingView dan feed harga saham bersifat informasional. Kuotasi transaksi berasal dari Devnet. [FAQ data TradingView](https://www.tradingview.com/widget-docs/faq/data/) · [Ketentuan TradingView](https://www.tradingview.com/policies/)

[Adapter saat ini](../apps/web/src/server/market-prices.ts) meminta saham katalog prototype dan USD/IDR dalam satu batch. Cache server untuk penutupan berlaku lima menit. Penyedia menghitung satu kredit per simbol, jadi sesuaikan cakupan dengan paket. Refresh aplikasi setiap 60 detik tidak mengubah keterlambatan feed atau hak tayangnya. [Paket Basic](https://twelvedata.com/pricing) · [Dokumentasi kuotasi](https://twelvedata.com/docs/market-data/quote)

Aktifkan `TWELVE_DATA_EXTERNAL_DISPLAY=true` dan isi `TWELVE_DATA_API_KEY` pada server saat akun punya hak tayang yang mencakup deployment tersebut. `MARKET_DATA_SYMBOLS` menentukan simbol yang diambil oleh adaptor dan bisa diperluas sesuai kuota paket.
