import {
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  Gift,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DsComponentBlock, DsSurfaceFrame } from "./design-system-layout";
import { InteractiveFaqAccordion, InteractiveTradeToggle } from "./interactive-controls";

export interface DomainLabels {
  transactionTypeIcon: string;
  transactionTypeIconSubtitle: string;
  calloutNote: string;
  calloutNoteSubtitle: string;
  verificationStatusBadge: string;
  verificationStatusBadgeSubtitle: string;
  sidebarShell: string;
  sidebarShellSubtitle: string;
  faqAccordionItem: string;
  faqAccordionItemSubtitle: string;
  portfolioAllocationCard: string;
  portfolioAllocationCardSubtitle: string;
  hoverStatesHeader: string;
  tradeSegmentedToggle: string;
  bentoVerificationTile: string;
}

const txIcons = [
  { key: "Deposit", icon: ArrowDownLeft, color: "text-success" },
  { key: "Buy", icon: ArrowUpRight, color: "text-primary" },
  { key: "Sell", icon: ArrowDownLeft, color: "text-info" },
  { key: "Withdraw", icon: Wallet, color: "text-muted-foreground" },
  { key: "Dividend", icon: Coins, color: "text-warning" },
  { key: "Earn", icon: TrendingUp, color: "text-success" },
  { key: "Reward", icon: Gift, color: "text-warning" },
] as const;

const sidebarItems = [
  { label: "Beranda", short: "B", active: true },
  { label: "Pasar", short: "P", active: false },
  { label: "Portofolio", short: "P", active: false },
  { label: "Earn", short: "E", active: false },
  { label: "Riwayat", short: "H", active: false },
] as const;

const allocationSlices = [
  {
    label: "AAPL · Apple",
    pct: "62%",
    dotClass: "bg-primary",
    strokeClass: "stroke-primary",
    dashArray: "155.8 251.3",
    dashOffset: "0",
  },
  {
    label: "NVDA · Nvidia",
    pct: "25%",
    dotClass: "bg-success",
    strokeClass: "stroke-success",
    dashArray: "62.8 251.3",
    dashOffset: "-155.8",
  },
  {
    label: "Saldo Rupiah",
    pct: "13%",
    dotClass: "bg-info",
    strokeClass: "stroke-info",
    dashArray: "32.7 251.3",
    dashOffset: "-218.6",
  },
] as const;

export function DomainBlocks({ labels }: { labels: DomainLabels }) {
  return (
    <>
      <DsComponentBlock
        title={labels.transactionTypeIcon}
        subtitle={labels.transactionTypeIconSubtitle}
      >
        <DsSurfaceFrame>
          {txIcons.map(({ key, icon: Icon, color }) => (
            <div
              key={key}
              title={key}
              className="flex size-9 items-center justify-center rounded-full border border-input bg-secondary"
            >
              <Icon className={`size-4 ${color}`} />
            </div>
          ))}
        </DsSurfaceFrame>
      </DsComponentBlock>

      <DsComponentBlock title={labels.calloutNote} subtitle={labels.calloutNoteSubtitle}>
        <DsSurfaceFrame className="grid w-full gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Alert className="rounded-[10px] border-input bg-secondary px-3.5 py-3">
            <AlertDescription className="text-xs text-foreground">
              Order dieksekusi otomatis lewat rute agregator terbaik.
            </AlertDescription>
          </Alert>
          <Alert
            variant="success"
            className="rounded-[10px] border-success bg-success/10 px-3.5 py-3"
          >
            <AlertDescription className="text-xs text-success">
              Pembayaran diterima. Rp1.000.000 masuk ke balance Rupiah.
            </AlertDescription>
          </Alert>
          <Alert
            variant="warning"
            className="rounded-[10px] border-warning bg-warning/10 px-3.5 py-3"
          >
            <AlertDescription className="text-xs text-warning">
              Bursa AS sedang tutup. Selisih harga sedikit lebih lebar.
            </AlertDescription>
          </Alert>
          <Alert
            variant="destructive"
            className="rounded-[10px] border-destructive bg-destructive/10 px-3.5 py-3"
          >
            <AlertDescription className="text-xs text-destructive">
              Layanan tidak tersedia bagi warga atau penduduk Amerika Serikat.
            </AlertDescription>
          </Alert>
        </DsSurfaceFrame>
      </DsComponentBlock>

      <DsComponentBlock
        title={labels.verificationStatusBadge}
        subtitle={labels.verificationStatusBadgeSubtitle}
      >
        <DsSurfaceFrame className="grid w-full gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-primary bg-secondary text-primary-hover">
              <RefreshCw className="size-4" />
            </span>
            <span className="text-xs leading-snug text-foreground">
              Memeriksa status AS &amp; dokumen identitas
            </span>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-success/30 bg-success/10 px-4 py-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-success bg-success/10 text-base font-semibold text-success">
              ✓
            </span>
            <span className="text-xs leading-snug text-foreground">
              Verifikasi identitas &amp; status non-AS disetujui
            </span>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-warning bg-warning/10 text-base font-semibold text-warning">
              !
            </span>
            <span className="text-xs leading-snug text-foreground">
              Ditemukan US Indicia — perlu dokumen pendukung
            </span>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-destructive bg-destructive/10 text-base font-semibold text-destructive">
              ×
            </span>
            <span className="text-xs leading-snug text-foreground">
              Diblokir: kewarganegaraan atau domisili Amerika Serikat
            </span>
          </div>
        </DsSurfaceFrame>
      </DsComponentBlock>

      <DsComponentBlock title={labels.sidebarShell} subtitle={labels.sidebarShellSubtitle}>
        <DsSurfaceFrame>
          <aside className="flex h-[256px] w-[232px] flex-col gap-1.5 rounded-xl border border-border bg-card px-3.5 py-4">
            <span className="px-2 pb-1 text-sm font-bold tracking-tight text-primary">1stocks</span>
            {sidebarItems.map((item) => (
              <div
                key={item.label}
                className={
                  item.active
                    ? "flex h-9 items-center rounded-[9px] border border-primary bg-secondary px-3 text-xs font-medium text-foreground"
                    : "flex h-[34px] items-center rounded-[9px] px-3 text-xs text-muted-foreground"
                }
              >
                {item.label}
              </div>
            ))}
          </aside>

          <aside className="flex h-[256px] w-[76px] flex-col items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-4">
            <span className="pb-1 text-sm font-bold text-primary">1S</span>
            {sidebarItems.map((item) => (
              <div
                key={item.label}
                className={
                  item.active
                    ? "flex h-9 w-9 items-center justify-center rounded-[9px] border border-primary bg-secondary text-xs font-medium text-foreground"
                    : "flex h-[34px] w-9 items-center justify-center rounded-[9px] text-xs text-muted-foreground"
                }
              >
                {item.short}
              </div>
            ))}
          </aside>
        </DsSurfaceFrame>
      </DsComponentBlock>

      <DsComponentBlock title={labels.faqAccordionItem} subtitle={labels.faqAccordionItemSubtitle}>
        <DsSurfaceFrame className="w-full max-w-[986px]">
          <InteractiveFaqAccordion />
        </DsSurfaceFrame>
      </DsComponentBlock>

      <DsComponentBlock
        title={labels.portfolioAllocationCard}
        subtitle={labels.portfolioAllocationCardSubtitle}
      >
        <div className="flex w-fit max-w-full flex-wrap items-center gap-[22px] rounded-xl border border-border bg-card px-5 py-4.5">
          <svg
            viewBox="0 0 132 132"
            className="size-[132px] -rotate-90"
            role="img"
            aria-label="Portfolio Allocation Donut"
          >
            <circle cx="66" cy="66" r="40" fill="none" className="stroke-border" strokeWidth="18" />
            {allocationSlices.map((slice) => (
              <circle
                key={slice.label}
                cx="66"
                cy="66"
                r="40"
                fill="none"
                className={slice.strokeClass}
                strokeWidth="18"
                strokeDasharray={slice.dashArray}
                strokeDashoffset={slice.dashOffset}
              />
            ))}
          </svg>

          <ul className="flex flex-col gap-2">
            {allocationSlices.map((slice) => (
              <li
                key={slice.label}
                className="flex items-center justify-between gap-3.5 rounded-lg bg-secondary px-2.5 py-1.5 text-xs"
              >
                <span className="flex items-center gap-2 text-foreground">
                  <span className={`size-2 rounded-full ${slice.dotClass}`} aria-hidden />
                  {slice.label}
                </span>
                <span className="font-mono text-muted-foreground tabular-nums">{slice.pct}</span>
              </li>
            ))}
          </ul>
        </div>
      </DsComponentBlock>

      <div className="flex flex-col gap-6 pt-4">
        <h2 className="text-base font-semibold text-primary-hover">{labels.hoverStatesHeader}</h2>

        <DsSurfaceFrame tone="obsidian">
          <span className="inline-flex h-12 items-center rounded-full border border-primary bg-primary px-6.5 text-sm font-semibold text-primary-foreground">
            ✦ Masuk dengan Google
          </span>
          <span className="inline-flex h-12 items-center rounded-full border border-primary-hover bg-primary-hover px-6.5 text-sm font-semibold text-primary-foreground">
            ✦ Masuk dengan Google
          </span>
          <span className="inline-flex h-12 items-center rounded-full border border-white/25 bg-white/5 px-6.5 text-sm font-semibold text-foreground">
            Cara kerjanya ↗
          </span>
          <span className="inline-flex h-12 items-center rounded-full border border-primary bg-primary/10 px-6.5 text-sm font-semibold text-primary-hover">
            Cara kerjanya ↗
          </span>
        </DsSurfaceFrame>

        <DsSurfaceFrame tone="obsidian">
          <div className="flex h-[150px] w-[320px] flex-col gap-2.5 rounded-3xl border border-border bg-card p-6">
            <h3 className="text-base font-semibold text-foreground">Kartu Interaktif</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              State Default: Card Moss #121A10 + Hairline Rule.
            </p>
          </div>
          <div className="flex h-[150px] w-[320px] flex-col gap-2.5 rounded-3xl border border-primary bg-secondary p-6">
            <h3 className="text-base font-semibold text-primary-hover">Kartu Interaktif</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              State Hover: border glow Moss Lime + elevasi halus.
            </p>
          </div>
        </DsSurfaceFrame>
      </div>

      <DsComponentBlock title={labels.tradeSegmentedToggle}>
        <DsSurfaceFrame tone="obsidian">
          <InteractiveTradeToggle />
        </DsSurfaceFrame>
      </DsComponentBlock>

      <DsComponentBlock title={labels.bentoVerificationTile}>
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="flex h-[68px] items-center gap-3.5 rounded-xl border border-border bg-secondary px-4">
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-success bg-success/15 text-xs font-bold text-success">
              ✓
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold tracking-wider text-muted-foreground">
                DOKUMEN IDENTITAS (KYC)
              </span>
              <span className="text-xs font-medium text-foreground">
                Terverifikasi · WNI dari KTP
              </span>
            </div>
          </div>

          <div className="flex h-[68px] items-center gap-3.5 rounded-xl border border-border bg-secondary px-4">
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-warning bg-warning/15 text-xs font-bold text-warning">
              !
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold tracking-wider text-muted-foreground">
                DOKUMEN IDENTITAS (KYC)
              </span>
              <span className="text-xs font-medium text-foreground">Sedang ditinjau</span>
            </div>
          </div>

          <div className="flex h-[68px] items-center gap-3.5 rounded-xl border border-border bg-secondary px-4">
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-destructive bg-destructive/15 text-xs font-bold text-destructive">
              ×
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold tracking-wider text-muted-foreground">
                US INDICIA (TEMPAT LAHIR, NOMOR HP)
              </span>
              <span className="text-xs font-medium text-foreground">Terdeteksi · Diblokir</span>
            </div>
          </div>
        </div>
      </DsComponentBlock>
    </>
  );
}
