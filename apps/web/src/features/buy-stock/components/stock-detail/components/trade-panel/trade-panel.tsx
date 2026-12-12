"use client";

import { useState } from "react";
import { MascotStatus } from "@/components/common/mascot-status";
import { useTranslations } from "next-intl";
import { useWalletSession } from "@/features/account/model/use-wallet-session";
import { WalletDetails } from "@/features/account/components/wallet-details";
import { SignInButton } from "@/features/account/components/sign-in-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useActiveLocale } from "@/i18n/use-locale";
import { formatDecimalPoint, formatRupiah } from "@/lib/formatters";
import type { TradingProfile } from "@/types/trading-profile.types";
import type { QuoteProblem } from "../../../../model/buy-types";
import { requestErrorMessage } from "../../../../model/offer-logic";
import { offerText } from "../../../../model/offer-text";
import {
  amountForPercent,
  assessTrade,
  percentForAmount,
  sharesToIdr,
  type TradeSide,
  type TradeUnit,
} from "../../../../model/trade-amount";
import type { PriceChange, TradeOrder } from "../../../../use-buy-stock";
import { QuickDepositDialog } from "../quick-deposit";

function formatShares(value: string, locale: "id" | "en") {
  return formatDecimalPoint(value, locale);
}

function formatEstimateShares(value: string, locale: "id" | "en") {
  const [whole, fraction = ""] = value.split(".");
  const trimmed = fraction.slice(0, 4).replace(/0+$/, "");
  return formatDecimalPoint(trimmed ? `${whole}.${trimmed}` : whole, locale);
}

export function TradePanel({
  profile,
  initialSide,
  initialAmount,
  canQuote,
  isRequesting,
  requestError,
  priceChange,
  onSubmit,
  onAcceptPrice,
  onRetry,
}: {
  profile: TradingProfile;
  initialSide: TradeSide;
  initialAmount?: string;
  canQuote: boolean;
  isRequesting: boolean;
  requestError: QuoteProblem | null;
  priceChange: PriceChange | null;
  onSubmit: (order: TradeOrder) => void;
  onAcceptPrice: () => void;
  onRetry: () => void;
}) {
  const session = useWalletSession();
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();
  const [side, setSide] = useState<TradeSide>(initialSide);
  const [unit, setUnit] = useState<TradeUnit>(initialSide === "sell" ? "shares" : "idr");
  const [rawAmount, setRawAmount] = useState(initialAmount ?? "");
  const [depositOpen, setDepositOpen] = useState(false);

  const context = {
    side,
    unit,
    rawAmount,
    locale,
    tradable: profile.tradable,
    marketOpen: profile.marketOpen,
    accountRestricted: profile.accountRestricted,
    minOrderIdr: side === "sell" && profile.mockDevnet ? 1 : profile.minOrderIdr,
    balanceIdr: profile.balanceIdr,
    holdingsShares: profile.holdingsShares,
    maxSellShares: profile.maxSellShares,
    priceIdr: profile.referencePriceIdr,
  };
  const draft = assessTrade(context);
  const percent = percentForAmount(context);
  const sell = side === "sell";
  const blocked =
    !canQuote ||
    isRequesting ||
    draft.issue === "empty" ||
    draft.issue === "invalid" ||
    draft.issue === "below-minimum" ||
    draft.issue === "no-holdings" ||
    draft.issue === "exceeds-holdings" ||
    draft.issue === "exceeds-single-issuer" ||
    draft.issue === "not-tradable" ||
    draft.issue === "account-restricted" ||
    draft.issue === "insufficient-balance" ||
    draft.issue === "market-closed";

  function submit() {
    if (!draft.idr || !draft.shares || blocked) return;
    if (draft.issue === "insufficient-balance") {
      setDepositOpen(true);
      return;
    }
    onSubmit(
      sell
        ? { side: "sell", amountShares: draft.shares, referencePriceIdr: profile.referencePriceIdr }
        : {
            side: "buy",
            amountIdrx: String(draft.idr),
            referencePriceIdr: profile.referencePriceIdr,
          },
    );
  }

  if (requestError && !sell) {
    return (
      <section
        className="grid content-center justify-items-center gap-3.5 rounded-2xl border border-border-card bg-card px-6 py-12 text-center"
        aria-label={t("trade.panel")}
        role="alert"
      >
        <span
          className="grid size-12 place-items-center rounded-full bg-destructive/15 text-xl font-bold text-destructive"
          aria-hidden
        >
          ✕
        </span>
        <h2 className="font-display text-lg leading-6 font-semibold">
          {t("trade.orderFailedTitle")}
        </h2>
        <p className="max-w-[340px] text-[15px] leading-[22.5px] text-muted-foreground">
          {t("trade.orderFailedBody")} {offerText(requestErrorMessage(requestError), t, errors)}
        </p>
        <p className="w-full rounded-[10px] bg-compliance px-3.5 py-2.5 text-[11px] leading-4 font-medium text-warning">
          {t("trade.errorCodeLine", { code: requestError })}
        </p>
        <Button
          type="button"
          className="h-12 w-full rounded-xl text-sm font-semibold"
          onClick={onRetry}
        >
          {t("trade.tryAgain")}
        </Button>
      </section>
    );
  }

  const estimate = estimateRow(t, locale, sell, unit, draft.idr, draft.shares);
  const holdingValue =
    profile.referencePriceIdr === null
      ? null
      : sharesToIdr(profile.holdingsShares, profile.referencePriceIdr);

  return (
    <section
      className="grid min-w-0 gap-3 rounded-xl border border-border-card bg-card p-[19px]"
      aria-label={t("trade.panel")}
    >
      <ToggleGroup
        value={[side]}
        onValueChange={(group) => {
          const next = group.at(-1);
          if (next !== "buy" && next !== "sell") return;
          onRetry();
          setSide(next);
          setUnit(next === "sell" ? "shares" : "idr");
          setRawAmount("");
        }}
        spacing={0}
        className="grid w-full min-w-0 grid-cols-2 gap-[3px] rounded-[10px] bg-sidebar p-1"
        aria-label={t("trade.sideLabel")}
      >
        <ToggleGroupItem
          value="buy"
          className="h-12 w-full rounded-lg text-lg leading-5 font-medium text-muted-foreground aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-primary-foreground"
        >
          {t("trade.buy")}
        </ToggleGroupItem>
        <ToggleGroupItem
          value="sell"
          className="h-12 w-full rounded-lg text-lg leading-5 font-medium text-muted-foreground aria-pressed:bg-destructive aria-pressed:font-semibold aria-pressed:text-primary-foreground"
        >
          {t("trade.sell")}
        </ToggleGroupItem>
      </ToggleGroup>

      {draft.issue === "account-restricted" || draft.issue === "no-holdings" ? (
        <div className="grid justify-items-center gap-2.5 px-4 py-9 text-center">
          <h3 className="font-display text-[15px] leading-[22.5px] font-semibold tracking-[-0.15px]">
            {draft.issue === "account-restricted"
              ? t("trade.purchaseUnavailable")
              : t("trade.noHoldingsTitle", { name: profile.shortName })}
          </h3>
          <p className="text-[15px] leading-[22.5px] text-muted-foreground">
            {draft.issue === "account-restricted"
              ? t("trade.restrictedSellHint")
              : t("trade.buyFirst")}
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-1 h-[44.5px] rounded-[10px] px-4 text-[15px] leading-[22.5px] font-semibold"
            onClick={() => {
              const next = draft.issue === "account-restricted" ? "sell" : "buy";
              setSide(next);
              setUnit(next === "sell" ? "shares" : "idr");
              setRawAmount("");
            }}
          >
            {draft.issue === "account-restricted" ? t("trade.goSell") : t("trade.goBuy")}
          </Button>
        </div>
      ) : (
        <div className="grid gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("trade.amount")}</span>
          </div>
          <InputGroup
            className="h-[62px] rounded-xl border-0 bg-background px-[15px]"
            aria-invalid={
              draft.issue === "invalid" ||
              draft.issue === "exceeds-holdings" ||
              draft.issue === "exceeds-single-issuer"
            }
          >
            {unit === "idr" ? (
              <InputGroupAddon align="inline-start">
                <InputGroupText>Rp</InputGroupText>
              </InputGroupAddon>
            ) : null}
            <InputGroupInput
              inputMode="decimal"
              className="font-mono text-2xl font-medium tabular-nums"
              aria-label={t("trade.amount")}
              placeholder="0"
              disabled={!profile.tradable}
              value={
                unit === "idr" && rawAmount
                  ? new Intl.NumberFormat(locale === "id" ? "id-ID" : "en-US").format(
                      Number(rawAmount.replace(/\D/g, "")),
                    )
                  : rawAmount
              }
              onChange={(event) => {
                if (requestError) onRetry();
                setRawAmount(
                  unit === "idr" ? event.target.value.replace(/\D/g, "") : event.target.value,
                );
              }}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                aria-label={unit === "idr" ? t("trade.unitShares") : t("trade.unitIdr")}
                onClick={() => {
                  if (requestError) onRetry();
                  setUnit(unit === "idr" ? "shares" : "idr");
                  setRawAmount("");
                }}
              >
                {unit === "idr" ? "IDR" : t("trade.shareMark")}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <div
            className={
              sell
                ? "[&_[data-slot=slider-range]]:bg-destructive [&_[data-slot=slider-thumb]]:size-3.5 [&_[data-slot=slider-thumb]]:border-0 [&_[data-slot=slider-thumb]]:bg-foreground [&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-track]]:bg-secondary"
                : "[&_[data-slot=slider-range]]:bg-primary [&_[data-slot=slider-thumb]]:size-3.5 [&_[data-slot=slider-thumb]]:border-0 [&_[data-slot=slider-thumb]]:bg-foreground [&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-track]]:bg-secondary"
            }
          >
            <Slider
              min={0}
              max={100}
              step={1}
              value={[percent]}
              disabled={!profile.tradable}
              aria-label={t("trade.slider")}
              onValueChange={(next) => {
                if (requestError) onRetry();
                const value = Array.isArray(next) ? next[0] : next;
                const amount = amountForPercent(value ?? 0, context);
                setRawAmount(unit === "shares" && amount ? formatShares(amount, locale) : amount);
              }}
            />
          </div>
          <div className="flex justify-between text-xs">
            {(
              [
                [0, "0%"],
                [25, "25%"],
                [50, "50%"],
                [75, "75%"],
                [100, t("trade.max")],
              ] as const
            ).map(([value, label]) => (
              <Button
                key={value}
                type="button"
                variant="ghost"
                className={`h-[22px] rounded-md px-1 text-xs leading-[18px] font-normal ${
                  percent === value ? "bg-secondary text-foreground" : "text-muted-foreground"
                }`}
                onClick={() => {
                  if (requestError) onRetry();
                  const amount = amountForPercent(value, context);
                  setRawAmount(unit === "shares" && amount ? formatShares(amount, locale) : amount);
                }}
              >
                {label}
              </Button>
            ))}
          </div>

          <dl className="grid gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">
                {sell
                  ? unit === "idr"
                    ? t("trade.holdingValue")
                    : t("trade.owned")
                  : t("trade.balance")}
              </dt>
              <dd className="font-mono tabular-nums">
                {sell && unit === "shares"
                  ? t("trade.sharesUnit", { amount: formatShares(profile.holdingsShares, locale) })
                  : formatRupiah(sell ? (holdingValue ?? 0) : profile.balanceIdr, locale)}
              </dd>
            </div>
          </dl>
          {sell &&
            profile.maxSellShares &&
            Number(profile.maxSellShares) < Number(profile.holdingsShares) && (
              <p className="text-xs text-muted-foreground">
                {t("trade.singleIssuerLimit", {
                  max: formatShares(profile.maxSellShares, locale),
                })}
              </p>
            )}
          {estimate ? (
            <div
              className={`grid gap-3 rounded-[10px] bg-background px-[13px] py-[13px] ${sell ? "min-h-20" : "min-h-[106px]"}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] leading-[19.5px] text-muted-foreground">
                  {estimate.label}
                </span>
                <span className="font-mono text-[18px] leading-[27px] tabular-nums">
                  {estimate.value}
                </span>
              </div>
              {sell ? (
                <p className="text-[12.5px] leading-[18.75px] text-muted-foreground">
                  {t("trade.includedFees")}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-[13px] leading-[19.5px] text-muted-foreground">
              {t("trade.enterAmount")}
            </p>
          )}

          <Status
            issue={draft.issue}
            profile={profile}
            shortfall={draft.shortfallIdr}
            requestError={requestError}
            priceChange={priceChange}
            onAcceptPrice={onAcceptPrice}
          />

          {isRequesting && !sell && (
            <div role="status" className="flex items-center gap-3 rounded-xl bg-secondary p-3">
              <MascotStatus />
              <div>
                <p className="font-medium">{t("analysis.checkingQuotes")}</p>
                <p className="text-xs text-muted-foreground">{t("analysis.checkingQuotesBody")}</p>
              </div>
            </div>
          )}
          {canQuote || !profile.tradable ? (
            <>
              <Button
                type="button"
                className="h-[44.5px] w-full rounded-[10px] text-[15px] leading-[22.5px] disabled:opacity-45"
                variant={sell ? "destructive" : "default"}
                disabled={blocked}
                onClick={submit}
              >
                {isRequesting
                  ? t("trade.processing")
                  : sell
                    ? t("trade.sellCta", { name: profile.shortName })
                    : t("trade.buyCta", { name: profile.shortName })}
              </Button>
              {draft.issue === "insufficient-balance" && draft.shortfallIdr ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="h-[44.5px] w-full rounded-[10px] text-[15px] leading-[22.5px]"
                  onClick={() => setDepositOpen(true)}
                >
                  {t("trade.depositCta", { amount: formatRupiah(draft.shortfallIdr, locale) })}
                </Button>
              ) : null}
            </>
          ) : session.status === "signed-in" &&
            session.managedDevnet &&
            session.wallet.status !== "ready" ? (
            <WalletDetails wallet={session.wallet} />
          ) : (
            <SignInButton variant="default" shape="pill" className="w-full" />
          )}
          <QuickDepositDialog
            open={depositOpen}
            onOpenChange={setDepositOpen}
            suggestedIdr={draft.shortfallIdr}
          />
        </div>
      )}
    </section>
  );
}

function estimateRow(
  t: ReturnType<typeof useTranslations<"buyStock">>,
  locale: "id" | "en",
  sell: boolean,
  unit: TradeUnit,
  idr: number | null,
  shares: string | null,
) {
  if (!idr || !shares) return null;
  if (sell && unit === "idr") {
    return { label: t("trade.sharesSoldLabel"), value: formatEstimateShares(shares, locale) };
  }
  if (sell) {
    return { label: t("trade.estimatedProceedsLabel"), value: formatRupiah(idr, locale) };
  }
  if (unit === "shares") {
    return { label: t("trade.estimatedCostLabel"), value: formatRupiah(idr, locale) };
  }
  return { label: t("trade.estimatedSharesLabel"), value: formatEstimateShares(shares, locale) };
}

function Status({
  issue,
  profile,
  shortfall,
  requestError,
  priceChange,
  onAcceptPrice,
}: {
  issue: ReturnType<typeof assessTrade>["issue"];
  profile: TradingProfile;
  shortfall: number | null;
  requestError: QuoteProblem | null;
  priceChange: PriceChange | null;
  onAcceptPrice: () => void;
}) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();

  if (priceChange && profile.referencePriceIdr) {
    const quoted = Number(priceChange.quotedPerShare.split(".")[0] || 0);
    const delta =
      profile.referencePriceIdr > 0
        ? ((quoted - profile.referencePriceIdr) / profile.referencePriceIdr) * 100
        : 0;
    const sign = delta >= 0 ? "+" : "";
    return (
      <div className="rounded-[10px] bg-alert-warning px-[15px] py-[15px] text-[13.5px] leading-[20.25px] text-warning">
        <p>
          {t("trade.priceChangedBody", {
            percent: `${sign}${delta.toFixed(2).replace(".", ",")}%`,
          })}
        </p>
        <Button type="button" size="sm" className="mt-2" onClick={onAcceptPrice}>
          {t("trade.acceptPrice")}
        </Button>
      </div>
    );
  }
  if (requestError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>{t("trade.failed")}</AlertTitle>
        <AlertDescription>
          {offerText(requestErrorMessage(requestError), t, errors)}
        </AlertDescription>
      </Alert>
    );
  }
  if (issue === "account-restricted") {
    return (
      <Alert variant="destructive">
        <AlertTitle>{t("trade.accountRestrictedTitle")}</AlertTitle>
        <AlertDescription>{t("trade.accountRestricted")}</AlertDescription>
      </Alert>
    );
  }
  if (issue === "not-tradable") {
    return (
      <Alert>
        <AlertDescription>{t("trade.notTradable", { name: profile.displayName })}</AlertDescription>
      </Alert>
    );
  }
  if (issue === "no-holdings") {
    return (
      <Alert variant="warning">
        <AlertDescription>{t("trade.noHoldings")}</AlertDescription>
      </Alert>
    );
  }
  if (issue === "below-minimum") {
    return (
      <p className="rounded-[10px] bg-alert-warning px-[15px] py-[15px] text-[13.5px] leading-[20.25px] text-alert-warning-foreground">
        {t("trade.belowMinimum", { min: formatRupiah(profile.minOrderIdr, locale) })}
      </p>
    );
  }
  if (issue === "exceeds-holdings" || issue === "exceeds-single-issuer") {
    return (
      <p className="rounded-[10px] bg-compliance px-[15px] py-[15px] text-[13.5px] leading-[20.25px] text-compliance-foreground">
        {issue === "exceeds-single-issuer"
          ? t("trade.sellSeparately")
          : t("trade.exceedsHoldings", { owned: formatShares(profile.holdingsShares, locale) })}
      </p>
    );
  }
  if (issue === "insufficient-balance" && shortfall) {
    return (
      <p className="rounded-[10px] bg-alert-destructive px-[15px] py-[15px] text-[13.5px] leading-[20.25px] text-alert-destructive-foreground">
        {t("trade.shortBalance", { amount: formatRupiah(shortfall, locale) })}
      </p>
    );
  }
  if (issue === "market-closed") {
    return (
      <Alert>
        <AlertTitle>{t("trade.marketClosedTitle")}</AlertTitle>
        <AlertDescription>{t("trade.marketClosed")}</AlertDescription>
      </Alert>
    );
  }
  if (issue === "invalid") {
    return (
      <Alert variant="destructive">
        <AlertDescription>{t("invalidAmount")}</AlertDescription>
      </Alert>
    );
  }
  return null;
}
