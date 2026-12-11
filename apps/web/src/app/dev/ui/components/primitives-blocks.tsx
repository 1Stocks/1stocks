import { CurrencyInput } from "@/components/common/currency-input";
import { IssuerLogo } from "@/components/common/issuer-logo";
import { StockLogo } from "@/components/common/stock-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { DsComponentBlock, DsSurfaceFrame, DsVariantRow } from "./design-system-layout";
import { InteractiveLanguageSwitcher, InteractiveSegmentedControl } from "./interactive-controls";

export interface PrimitivesLabels {
  buttons: string;
  buttonMatrixSubtitle: string;
  statusBadge: string;
  badgeSubtitle: string;
  amountInput: string;
  inputSubtitle: string;
  sidebarNavItem: string;
  sidebarNavItemSubtitle: string;
  assetCard: string;
  assetCardSubtitle: string;
  languageSwitcher: string;
  languageSwitcherSubtitle: string;
  segmentedControl: string;
  segmentedControlSubtitle: string;
}

export function PrimitivesBlocks({ labels }: { labels: PrimitivesLabels }) {
  return (
    <>
      <DsComponentBlock title={labels.buttons} subtitle={labels.buttonMatrixSubtitle}>
        <DsVariantRow>
          <Button className="min-w-[120px]">Beli Apple</Button>
          <Button variant="secondary" className="min-w-[120px]">
            Bandingkan
          </Button>
          <Button variant="ghost" className="min-w-[120px]">
            Batal
          </Button>
          <Button disabled className="min-w-[120px]">
            Tidak tersedia
          </Button>
        </DsVariantRow>
        <DsVariantRow>
          <Button size="sm" className="min-w-[120px]">
            Beli Apple
          </Button>
          <Button size="sm" variant="secondary" className="min-w-[120px]">
            Bandingkan
          </Button>
          <Button size="sm" variant="ghost" className="min-w-[120px]">
            Batal
          </Button>
          <Button size="sm" disabled className="min-w-[120px]">
            Tidak tersedia
          </Button>
        </DsVariantRow>
        <DsVariantRow>
          <Button className="min-w-[120px] bg-primary-hover hover:bg-primary-hover">
            Beli Apple
          </Button>
          <Button disabled className="min-w-[120px]">
            <Spinner className="size-4" />
            Memproses
          </Button>
        </DsVariantRow>
      </DsComponentBlock>

      <DsComponentBlock title={labels.statusBadge} subtitle={labels.badgeSubtitle}>
        <DsVariantRow>
          <Badge>Reguler</Badge>
          <Badge variant="positive">+0,91%</Badge>
          <Badge variant="destructive">-9,68%</Badge>
          <Badge variant="warning">Bursa tutup</Badge>
          <Badge variant="info">Onchain 24/7</Badge>
          <Badge variant="brand">1Stocks</Badge>
          <span className="inline-flex items-center gap-1.5">
            <IssuerLogo issuer="Ondo" />
            <Badge variant="issuer-ondo">Ondo</Badge>
          </span>
        </DsVariantRow>
      </DsComponentBlock>

      <DsComponentBlock title={labels.amountInput} subtitle={labels.inputSubtitle}>
        <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
          <Field>
            <FieldLabel htmlFor="dev-amount-default">Nominal (Default)</FieldLabel>
            <CurrencyInput id="dev-amount-default" name="amount-default" defaultValue="100000" />
            <FieldDescription>Minimum Rp50.000</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="dev-amount-focused">Nominal (Focused)</FieldLabel>
            <CurrencyInput
              id="dev-amount-focused"
              name="amount-focused"
              defaultValue="1500000"
              className="border-primary"
            />
            <FieldDescription className="text-primary">Estimasi ~0,256 saham AAPL</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="dev-amount-error">Nominal (Error)</FieldLabel>
            <CurrencyInput
              id="dev-amount-error"
              name="amount-error"
              aria-invalid
              defaultValue="10000"
            />
            <FieldDescription className="text-destructive">
              Nominal di bawah minimum Rp50.000
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="dev-amount-disabled" className="text-muted-foreground">
              Nominal (Disabled)
            </FieldLabel>
            <CurrencyInput
              id="dev-amount-disabled"
              name="amount-disabled"
              disabled
              defaultValue="0"
            />
            <FieldDescription>Minimum Rp50.000</FieldDescription>
          </Field>
        </div>
      </DsComponentBlock>

      <DsComponentBlock title={labels.sidebarNavItem} subtitle={labels.sidebarNavItemSubtitle}>
        <div className="flex w-fit flex-wrap items-center gap-6 rounded-xl border border-border p-3">
          <div className="flex h-10 w-[220px] items-center gap-2.5 rounded-[9px] px-3 text-sm text-muted-foreground">
            <span>Pasar</span>
          </div>
          <div className="flex h-10 w-[220px] items-center gap-2.5 rounded-[9px] bg-card px-2.5 text-sm font-medium text-foreground">
            <span className="h-5 w-[3px] rounded-[2px] bg-primary" aria-hidden />
            <span>Beranda</span>
          </div>
          <div className="flex h-10 w-[220px] items-center gap-2.5 rounded-[9px] bg-secondary px-3 text-sm text-foreground">
            <span>Pasar</span>
          </div>
        </div>
      </DsComponentBlock>

      <DsComponentBlock title={labels.assetCard} subtitle={labels.assetCardSubtitle}>
        <div className="flex w-full max-w-[420px] items-center justify-between rounded-xl border border-border bg-card px-[18px] py-4">
          <div className="flex items-center gap-3">
            <StockLogo symbol="AAPL" />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-foreground">Apple Inc. (AAPL)</span>
              <span className="text-xs text-muted-foreground">3 penerbit · AAPLB terbaik</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
              Rp5.857.470
            </span>
            <span className="text-xs font-medium text-success">+0,91% hari ini</span>
          </div>
        </div>
      </DsComponentBlock>

      <DsComponentBlock title={labels.languageSwitcher} subtitle={labels.languageSwitcherSubtitle}>
        <DsSurfaceFrame>
          <InteractiveLanguageSwitcher />
        </DsSurfaceFrame>
      </DsComponentBlock>

      <DsComponentBlock title={labels.segmentedControl} subtitle={labels.segmentedControlSubtitle}>
        <DsSurfaceFrame>
          <InteractiveSegmentedControl />
        </DsSurfaceFrame>
      </DsComponentBlock>
    </>
  );
}
