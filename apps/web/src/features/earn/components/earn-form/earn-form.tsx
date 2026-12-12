import { useId } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { StockLogo } from "@/components/common/stock-logo";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { EARN_APY, MIN_EARN_UNITS, SHARE_UNITS } from "../../earn.constants";
import type { EarnPageState } from "../../use-earn";

export function EarnForm({ earn }: { earn: EarnPageState }) {
  const t = useTranslations("earn");
  const common = useTranslations("common");
  const id = useId();
  const {
    amountError,
    choices,
    maximum,
    minimum,
    mode,
    money,
    number,
    percent,
    selected,
    units,
    wallet,
  } = earn;
  const withdrawing = mode === "withdraw";
  const monthly = ((units / SHARE_UNITS) * EARN_APY) / 100 / 12;
  const canEnter = selected.holding > 0 || selected.deposited > 0 || selected.available > 0;
  const card = "grid min-w-0 gap-3 rounded-[14px] border border-border bg-card p-[18px]";

  if (wallet.pending)
    return (
      <div className={card} role="status">
        {t("walletLoading")}
      </div>
    );
  if (!choices.length || (wallet.error && !canEnter)) {
    return (
      <div className={card}>
        {wallet.error ? (
          <>
            <Alert variant="warning">
              <AlertDescription>{t("walletError")}</AlertDescription>
            </Alert>
            <Button type="button" variant="outline" onClick={() => void wallet.retry()}>
              {common("tryAgain")}
            </Button>
          </>
        ) : (
          <Empty className="gap-3 border-none px-2 py-5">
            <EmptyHeader>
              <EmptyTitle className="font-serif text-2xl">{t("emptyTitle")}</EmptyTitle>
              <EmptyDescription>{t("emptyHint")}</EmptyDescription>
            </EmptyHeader>
            <Button nativeButton={false} render={<Link href="/markets" />}>
              {t("openMarkets")}
            </Button>
          </Empty>
        )}
      </div>
    );
  }

  return (
    <form className={card} onSubmit={earn.openReview} noValidate>
      {wallet.error && (
        <Alert variant="warning">
          <AlertDescription>{t("walletError")}</AlertDescription>
          <Button type="button" variant="outline" onClick={() => void wallet.retry()}>
            {common("tryAgain")}
          </Button>
        </Alert>
      )}
      <FieldGroup className="gap-3">
        <Field>
          <FieldLabel id={`${id}-stock`}>{t("stock")}</FieldLabel>
          <ToggleGroup
            aria-labelledby={`${id}-stock`}
            value={[selected.symbol]}
            spacing={1}
            className="max-w-full overflow-x-auto p-0.5"
            onValueChange={(value) => {
              if (value[0]) earn.select(value[0]);
            }}
          >
            {(canEnter ? choices : [selected, ...choices]).map(({ symbol }) => (
              <ToggleGroupItem
                key={symbol}
                value={symbol}
                variant="outline"
                className="h-8 rounded-full px-2 text-xs data-pressed:border-success! data-pressed:bg-success/10 data-pressed:text-foreground!"
              >
                <StockLogo symbol={symbol} size={20} className="size-5" />
                {symbol}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Field>
        {!canEnter ? (
          <Empty className="gap-3 border-none px-2 py-4">
            <EmptyHeader>
              <EmptyTitle className="font-serif text-2xl">
                {t("unownedTitle", { stock: selected.name })}
              </EmptyTitle>
              <EmptyDescription>{t("emptyHint")}</EmptyDescription>
            </EmptyHeader>
            <Button
              nativeButton={false}
              render={<Link href={`/stocks/${selected.symbol.toLowerCase()}`} />}
            >
              {t("buyStock", { stock: selected.name })}
            </Button>
          </Empty>
        ) : (
          <>
            <ToggleGroup
              aria-label={t("orderMode")}
              value={[mode]}
              spacing={1}
              className="grid w-full grid-cols-2 border border-border bg-background p-1"
              onValueChange={(value) => {
                if (value[0] === "save" || value[0] === "withdraw") earn.selectMode(value[0]);
              }}
            >
              <ToggleGroupItem
                value="save"
                className="h-8 w-full rounded-md border border-transparent data-pressed:border-input"
              >
                {t("save")}
              </ToggleGroupItem>
              <ToggleGroupItem
                value="withdraw"
                className="h-8 w-full rounded-md border border-transparent data-pressed:border-input"
              >
                {t("withdraw")}
              </ToggleGroupItem>
            </ToggleGroup>
            <Field className="gap-1.5" data-invalid={Boolean(amountError)}>
              <FieldLabel htmlFor={`${id}-amount`}>{t("amount")}</FieldLabel>
              <InputGroup className="h-14 border-input">
                <InputGroupInput
                  {...earn.amountInput}
                  id={`${id}-amount`}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0"
                  aria-invalid={Boolean(amountError)}
                  aria-describedby={amountError ? `${id}-amount-error` : undefined}
                  className="font-mono"
                />
                <InputGroupAddon align="inline-end" className="text-xs font-semibold">
                  {t("shareUnit")}
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <div className="grid gap-1.5">
              <Slider
                aria-label={t("slider")}
                value={[Math.min(units, maximum)]}
                max={maximum || MIN_EARN_UNITS}
                step={1}
                largeStep={MIN_EARN_UNITS}
                disabled={maximum === 0}
                className="py-1.5 [&_[data-slot=slider-thumb]]:size-4 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:bg-foreground [&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-track]]:bg-input"
                onValueChange={(value) => earn.setAmount(Array.isArray(value) ? value[0] : value)}
              />
              <div className="flex justify-between">
                {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
                  const preset = Math.floor(maximum * fraction);
                  return (
                    <Button
                      key={fraction}
                      type="button"
                      variant="ghost"
                      size="xs"
                      disabled={maximum === 0}
                      className={cn(
                        "h-6 px-1.5 text-[11px]",
                        maximum > 0 && Math.abs(units - preset) < maximum / 200 && "text-primary",
                      )}
                      onClick={() => earn.setAmount(preset)}
                    >
                      {fraction === 1 ? t("maximum") : `${fraction * 100}%`}
                    </Button>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-between gap-3 text-[13px]">
              <span className="text-muted-foreground">
                {t(withdrawing ? "inEarn" : "available")}
              </span>
              <span className="font-mono">
                {number(maximum / SHARE_UNITS, 8)} {t("shareUnit")}
              </span>
            </div>
            {amountError && (
              <Alert id={`${id}-amount-error`} variant="warning">
                <AlertDescription>
                  {t(amountError, { minimum: number(minimum / SHARE_UNITS, 8) })}
                </AlertDescription>
              </Alert>
            )}
            {withdrawing ? (
              <p className="text-xs text-muted-foreground">{t("withdrawHint")}</p>
            ) : (
              <div className="grid gap-2 rounded-[10px] border border-border bg-background p-3">
                <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 text-[13px]">
                  <dt className="text-muted-foreground">{t("monthly")}</dt>
                  <dd className="text-right font-mono">
                    {units > 0 ? `+${number(monthly, 6)} ${t("shareUnit")}` : "—"}
                  </dd>
                  <dt className="text-muted-foreground">{t("equivalent")}</dt>
                  <dd className="text-right font-mono">
                    {units > 0 ? `≈ ${money(monthly * selected.price)}` : "—"}
                  </dd>
                </dl>
                <p className="text-xs text-muted-foreground">
                  {t("estimateHint", { apy: percent(EARN_APY), stock: selected.name })}
                </p>
              </div>
            )}
            <Button
              type="submit"
              className="h-12 w-full disabled:bg-primary/45 disabled:text-primary-foreground"
              disabled={!units || Boolean(amountError) || (!withdrawing && wallet.error)}
            >
              {t(withdrawing ? "withdrawFromEarn" : "action")}
            </Button>
            {!withdrawing && (
              <p className="text-xs text-muted-foreground">
                {t("saveHint", { stock: selected.name })}
              </p>
            )}
          </>
        )}
      </FieldGroup>
    </form>
  );
}
