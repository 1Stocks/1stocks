"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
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
import { formatDecimalPoint, formatNumber, formatRupiah } from "@/lib/formatters";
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

export function TradePanel({
  profile,
  initialSide,
  canQuote,
  isRequesting,
  requestError,
  priceChange,
  onSubmit,
  onAcceptPrice,
}: {
  profile: TradingProfile;
  initialSide: TradeSide;
  canQuote: boolean;
  isRequesting: boolean;
  requestError: QuoteProblem | null;
  priceChange: PriceChange | null;
  onSubmit: (order: TradeOrder) => void;
  onAcceptPrice: () => void;
}) {
  const t = useTranslations("buyStock");
  const locale = useActiveLocale();
  const [side, setSide] = useState<TradeSide>(initialSide);
  const [unit, setUnit] = useState<TradeUnit>(initialSide === "sell" ? "shares" : "idr");
  const [rawAmount, setRawAmount] = useState("");
  const [depositOpen, setDepositOpen] = useState(false);

  const context = {
    side,
    unit,
    rawAmount,
    locale,
    tradable: profile.tradable,
    marketOpen: profile.marketOpen || profile.mockDevnet === true,
    accountRestricted: profile.accountRestricted,
    minOrderIdr: profile.minOrderIdr,
    balanceIdr: profile.balanceIdr,
    holdingsShares: profile.holdingsShares,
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
    draft.issue === "not-tradable" ||
    draft.issue === "account-restricted" ||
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

  const estimate = estimateRow(t, locale, sell, unit, draft.idr, draft.shares);
  const holdingValue =
    profile.referencePriceIdr === null
      ? null
      : sharesToIdr(profile.holdingsShares, profile.referencePriceIdr);

  return (
    <section
      className="grid gap-4 rounded-xl border border-border bg-card p-4"
      aria-label={t("trade.panel")}
    >
      <ToggleGroup
        value={[side]}
        onValueChange={(group) => {
          const next = group.at(-1);
          if (next !== "buy" && next !== "sell") return;
          setSide(next);
          setUnit(next === "sell" ? "shares" : "idr");
          setRawAmount("");
        }}
        spacing={1}
        className="grid grid-cols-2"
        aria-label={t("trade.sideLabel")}
      >
        <ToggleGroupItem
          value="buy"
          className="aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {t("trade.buy")}
        </ToggleGroupItem>
        <ToggleGroupItem
          value="sell"
          disabled={profile.mockDevnet}
          className="aria-pressed:bg-destructive aria-pressed:text-destructive-foreground"
        >
          {t("trade.sell")}
        </ToggleGroupItem>
      </ToggleGroup>

      <div className="grid gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{t("trade.amount")}</span>
        </div>
        <InputGroup aria-invalid={draft.issue === "invalid" || draft.issue === "below-minimum"}>
          {unit === "idr" ? (
            <InputGroupAddon align="inline-start">
              <InputGroupText>Rp</InputGroupText>
            </InputGroupAddon>
          ) : null}
          <InputGroupInput
            inputMode="decimal"
            className="font-mono tabular-nums"
            aria-label={t("trade.amount")}
            placeholder="0"
            disabled={!profile.tradable || profile.accountRestricted}
            value={rawAmount}
            onChange={(event) => setRawAmount(event.target.value)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              aria-label={unit === "idr" ? t("trade.unitShares") : t("trade.unitIdr")}
              onClick={() => {
                setUnit(unit === "idr" ? "shares" : "idr");
                setRawAmount("");
              }}
            >
              {unit === "idr" ? "IDR" : t("trade.shareMark")}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <div className={sell ? "[&_[data-slot=slider-range]]:bg-destructive" : undefined}>
          <Slider
            min={0}
            max={100}
            step={1}
            value={[percent]}
            disabled={!profile.tradable || profile.accountRestricted}
            aria-label={t("trade.slider")}
            onValueChange={(next) => {
              const value = Array.isArray(next) ? next[0] : next;
              const amount = amountForPercent(value ?? 0, context);
              setRawAmount(unit === "shares" && amount ? formatShares(amount, locale) : amount);
            }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>{t("trade.max")}</span>
        </div>
      </div>

      <dl className="grid gap-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">
            {sell
              ? unit === "idr"
                ? t("trade.holdingValue")
                : t("trade.owned")
              : profile.mockDevnet
                ? "IDRX"
                : t("trade.balance")}
          </dt>
          <dd className="font-mono tabular-nums">
            {sell && unit === "shares"
              ? t("trade.sharesUnit", { amount: formatShares(profile.holdingsShares, locale) })
              : profile.mockDevnet
                ? formatNumber(profile.balanceIdr, locale, { maximumFractionDigits: 2 })
                : formatRupiah(sell ? (holdingValue ?? 0) : profile.balanceIdr, locale)}
          </dd>
        </div>
        {estimate ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{estimate.label}</dt>
            <dd className="text-right font-mono tabular-nums">{estimate.value}</dd>
          </div>
        ) : (
          <p className="text-muted-foreground">{t("trade.enterAmount")}</p>
        )}
        {profile.referencePriceIdr ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{t("trade.sharePrice")}</dt>
            <dd className="font-mono tabular-nums">
              {formatRupiah(profile.referencePriceIdr, locale)}
            </dd>
          </div>
        ) : null}
      </dl>

      <Status
        issue={draft.issue}
        profile={profile}
        shortfall={draft.shortfallIdr}
        requestError={requestError}
        isRequesting={isRequesting}
        priceChange={priceChange}
        onAcceptPrice={onAcceptPrice}
      />

      {canQuote || !profile.tradable ? (
        <Button
          type="button"
          className="w-full"
          variant={sell ? "destructive" : "default"}
          disabled={blocked && draft.issue !== "insufficient-balance"}
          onClick={submit}
        >
          {isRequesting
            ? t("trade.processing")
            : draft.issue === "insufficient-balance" && draft.shortfallIdr
              ? t("trade.depositCta", { amount: formatRupiah(draft.shortfallIdr, locale) })
              : sell
                ? t("trade.sellCta", { name: profile.shortName })
                : t("trade.buyCta", { name: profile.shortName })}
        </Button>
      ) : (
        <SignInButton variant="default" shape="pill" className="w-full" />
      )}
      <QuickDepositDialog
        open={depositOpen}
        onOpenChange={setDepositOpen}
        suggestedIdr={draft.shortfallIdr}
      />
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
    return { label: t("trade.sharesSoldLabel"), value: formatShares(shares, locale) };
  }
  if (sell) {
    return { label: t("trade.estimatedProceedsLabel"), value: formatRupiah(idr, locale) };
  }
  if (unit === "shares") {
    return { label: t("trade.estimatedCostLabel"), value: formatRupiah(idr, locale) };
  }
  return { label: t("trade.estimatedSharesLabel"), value: formatShares(shares, locale) };
}

function Status({
  issue,
  profile,
  shortfall,
  requestError,
  isRequesting,
  priceChange,
  onAcceptPrice,
}: {
  issue: ReturnType<typeof assessTrade>["issue"];
  profile: TradingProfile;
  shortfall: number | null;
  requestError: QuoteProblem | null;
  isRequesting: boolean;
  priceChange: PriceChange | null;
  onAcceptPrice: () => void;
}) {
  const t = useTranslations("buyStock");
  const errors = useTranslations("errors");
  const locale = useActiveLocale();

  if (priceChange && profile.referencePriceIdr) {
    return (
      <Alert variant="warning">
        <AlertTitle>{t("trade.priceChangedTitle")}</AlertTitle>
        <AlertDescription>
          {t("trade.priceChanged", {
            from: formatRupiah(profile.referencePriceIdr, locale),
            to: formatRupiah(Number(priceChange.quotedPerShare.split(".")[0] || 0), locale),
          })}
        </AlertDescription>
        <Button type="button" size="sm" className="mt-2" onClick={onAcceptPrice}>
          {t("trade.acceptPrice")}
        </Button>
      </Alert>
    );
  }
  if (isRequesting) {
    return (
      <Alert>
        <AlertTitle>{t("trade.processing")}</AlertTitle>
      </Alert>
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
      <Alert variant="warning">
        <AlertDescription>
          {t("trade.belowMinimum", { min: formatRupiah(profile.minOrderIdr, locale) })}
        </AlertDescription>
      </Alert>
    );
  }
  if (issue === "exceeds-holdings") {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          {t("trade.exceedsHoldings", {
            owned: formatShares(profile.holdingsShares, locale),
          })}
        </AlertDescription>
      </Alert>
    );
  }
  if (issue === "insufficient-balance" && shortfall) {
    return (
      <Alert variant="warning">
        <AlertDescription>
          {t("trade.shortBalance", { amount: formatRupiah(shortfall, locale) })}
        </AlertDescription>
      </Alert>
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
