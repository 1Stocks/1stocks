"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useActiveLocale } from "@/i18n/use-locale";
import { mockTradingMessages } from "@/i18n/mock-trading-messages";
import { HttpError } from "@/lib/http-client";
import { requestMockOrder } from "@/services/mock-trading.service";
import { amountSchema, type AmountForm } from "./model/buy-schema";
import { buyFlowReducer } from "./model/buy-flow-reducer";
import type { QuoteDestination, QuoteProblem, QuoteSet, Step } from "./model/buy-types";
import { referencePriceDiverged } from "./model/price-change";
import { isCurrentQuote } from "./model/quote-display";
import { findCurrentOffer, presets, summarizeOffer } from "./model/offer-logic";
import { isQuoteAbort, QuoteRequestError, requestQuotes } from "@/services/quote.service";
import { useQuoteClock } from "./model/use-quote-clock";
import type { MockDevnetSigner } from "@/types/mock-devnet.types";
import { confirmDevnetOrder } from "./model/confirm-devnet-order";

const initialStep: Step = { name: "detail" };

export type TradeOrder =
  | { side: "buy"; amountIdrx: string; referencePriceIdr: number | null }
  | { side: "sell"; amountShares: string; referencePriceIdr: number | null };

export type PriceChange = { set: QuoteSet; quotedPerShare: string };

export function useBuyStock(
  symbol: string,
  owner?: string,
  getAccessToken?: () => Promise<string | null>,
) {
  const queryClient = useQueryClient();
  const locale = useActiveLocale();
  const [step, dispatch] = useReducer(buyFlowReducer, initialStep);
  const [isRequesting, setIsRequesting] = useState(false);
  const [requestError, setRequestError] = useState<QuoteProblem | null>(null);
  const [devnetSignature, setDevnetSignature] = useState<string>();
  const [priceChange, setPriceChange] = useState<PriceChange | null>(null);
  const request = useRef<AbortController | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);
  const form = useForm<AmountForm>({
    resolver: zodResolver(amountSchema),
    defaultValues: { amount: "" },
  });
  const offer = step.name === "detail" ? step.offer : undefined;
  const comparison = step.name === "compare" ? step : null;
  const review = step.name === "review" ? step.review : null;
  const activeSet =
    step.name === "compare" ? step.set : step.name === "review" ? step.review.set : offer;
  const { now, markNow } = useQuoteClock(activeSet);
  const mutation = useMutation({
    mutationFn: (input: TradeOrder & { signal: AbortSignal }) =>
      requestQuotes({
        symbol,
        owner,
        side: input.side,
        amountIdrx: input.side === "buy" ? input.amountIdrx : undefined,
        amountShares: input.side === "sell" ? input.amountShares : undefined,
        signal: input.signal,
      }),
  });

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (step.name !== "detail") headingRef.current?.focus();
  }, [step.name]);

  function cancelRequest() {
    request.current?.abort();
    request.current = null;
    setIsRequesting(false);
  }

  function orderAmount(order: TradeOrder) {
    return order.side === "buy" ? order.amountIdrx : order.amountShares;
  }

  async function loadQuotes(order: TradeOrder, destination: QuoteDestination) {
    const previous = request.current;
    const controller = new AbortController();
    request.current = controller;
    previous?.abort();
    setRequestError(null);
    setPriceChange(null);
    setIsRequesting(true);
    try {
      const data = await mutation.mutateAsync({ ...order, signal: controller.signal });
      if (request.current !== controller || controller.signal.aborted) return;
      const loadedAt = Date.now();
      markNow(loadedAt);
      const set: QuoteSet = { amount: orderAmount(order), side: order.side, data };
      if (destination === "review") {
        const quote = review && findCurrentOffer(set, review.quote.token, loadedAt);
        if (quote && data.cluster === review?.set.data.cluster) {
          dispatch({
            type: "reviewRefreshed",
            review: { set, quote, refreshed: true },
            now: loadedAt,
          });
        } else {
          setRequestError("SELECTED_QUOTE_UNAVAILABLE");
        }
        return;
      }
      const quoted = summarizeOffer(set, loadedAt).quote;
      if (
        destination === "compare" &&
        quoted &&
        referencePriceDiverged(order.referencePriceIdr, quoted.idrxPerToken)
      ) {
        setPriceChange({ set, quotedPerShare: quoted.idrxPerToken });
        return;
      }
      dispatch({ type: "quotesLoaded", set, destination, now: loadedAt });
    } catch (error) {
      if (request.current !== controller || controller.signal.aborted || isQuoteAbort(error))
        return;
      setRequestError(error instanceof QuoteRequestError ? error.code : "LOAD_FAILED");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setIsRequesting(false);
      }
    }
  }

  function editAmount(next: string) {
    cancelRequest();
    setRequestError(null);
    setPriceChange(null);
    form.setValue("amount", next);
    dispatch({ type: "editAmount" });
  }

  function choosePreset(value: string) {
    if (!presets.some((preset) => preset.value === value)) return;
    editAmount(value);
  }

  function submitAmount(values: AmountForm) {
    const nominal = values.amount.trim();
    if (!nominal) {
      amountInputRef.current?.focus();
      return;
    }
    void loadQuotes({ side: "buy", amountIdrx: nominal, referencePriceIdr: null }, "detail");
  }

  function submitTrade(order: TradeOrder) {
    void loadQuotes(order, "compare");
  }

  function acceptPrice() {
    if (!priceChange) return;
    const loadedAt = Date.now();
    markNow(loadedAt);
    dispatch({
      type: "quotesLoaded",
      set: priceChange.set,
      destination: "compare",
      now: loadedAt,
    });
    setPriceChange(null);
  }

  function backToDetail() {
    cancelRequest();
    setRequestError(null);
    setPriceChange(null);
    dispatch({ type: "backToDetail" });
    window.requestAnimationFrame(() => amountInputRef.current?.focus());
  }

  function openCompare() {
    setRequestError(null);
    dispatch({ type: "openCompare", now });
  }

  function selectQuote(quoteId: string) {
    const clickedAt = Date.now();
    markNow(clickedAt);
    if (request.current) return;
    dispatch({ type: "selectQuote", quoteId, now: clickedAt });
  }

  function openReview() {
    const clickedAt = Date.now();
    markNow(clickedAt);
    if (request.current) return;
    dispatch({ type: "openReview", now: clickedAt });
  }

  async function confirm(sign?: MockDevnetSigner) {
    if (step.name !== "review" || request.current) return;
    const clickedAt = Date.now();
    const devnet = step.review.set.data.cluster === "solana-devnet";
    markNow(clickedAt);
    if (!isCurrentQuote(step.review.quote, clickedAt)) {
      reloadQuotes("review");
      return;
    }
    if (devnet) {
      if ((!sign && !getAccessToken) || !owner) return;
      const controller = new AbortController();
      request.current = controller;
      setRequestError(null);
      setIsRequesting(true);
      try {
        const proof = getAccessToken ? await getAccessToken() : sign;
        if (!proof) throw new HttpError(401, "UNAUTHORIZED", null);
        const signature = await confirmDevnetOrder(owner, step.review, proof, controller.signal);
        if (request.current !== controller) return;
        setDevnetSignature(signature);
        dispatch({ type: "confirm", now: clickedAt });
      } catch (error) {
        if (request.current !== controller) return;
        const code = error instanceof HttpError ? error.code : undefined;
        if (code === "SIGNER_REQUIRED") {
          void queryClient.invalidateQueries({ queryKey: ["devnet-signer"] });
        }
        if (code === "QUOTE_EXPIRED") {
          markNow(Math.max(Date.now(), Date.parse(step.review.quote.expiresAt)));
        } else if (code === "DEVNET_SIGNATURE_REQUIRED" || code === "INVALID_SIGNATURE") {
          setRequestError("DEVNET_SIGNATURE_REQUIRED");
        } else if (code === "ORDER_PENDING" || code === "ORDER_ALREADY_SETTLED") {
          setRequestError(code);
        } else {
          setRequestError("DEVNET_ORDER_FAILED");
        }
      } finally {
        void queryClient.invalidateQueries({ queryKey: ["trading-profile", symbol, owner] });
        void queryClient.invalidateQueries({ queryKey: ["mock-devnet-wallet", owner] });
        void queryClient.invalidateQueries({ queryKey: ["devnet-buy-history"] });
        if (request.current === controller) {
          request.current = null;
          setIsRequesting(false);
        }
      }
      return;
    }
    if (step.review.set.data.cluster === "mock-ledger") {
      if (!step.review.quote.quoteId.startsWith("mock.")) {
        setRequestError("SELECTED_QUOTE_UNAVAILABLE");
        return;
      }
      const side = step.review.set.side;
      const controller = new AbortController();
      request.current = controller;
      setRequestError(null);
      setIsRequesting(true);
      try {
        const order = await requestMockOrder(step.review.quote.quoteId, side, controller.signal);
        if (request.current !== controller) return;
        const refreshLedger = () => {
          void queryClient.invalidateQueries({ queryKey: ["trading-profile"] });
          void queryClient.invalidateQueries({ queryKey: ["home-dashboard"] });
          void queryClient.invalidateQueries({ queryKey: ["mock-portfolio"] });
        };
        const messages = mockTradingMessages[locale];
        const shares = order.shares.toLocaleString(locale, {
          minimumFractionDigits: 4,
          maximumFractionDigits: 4,
        });
        const complete = () => {
          toast.success(messages.completed(side, shares, "Apple"), { id: order.id });
          refreshLedger();
        };
        if (order.state === "pending") {
          toast.loading(messages.pending, { id: order.id });
          window.setTimeout(complete, order.settlesInMs);
        } else {
          complete();
        }
        refreshLedger();
      } catch (error) {
        if (request.current !== controller) return;
        const code = error instanceof HttpError ? error.code : undefined;
        if (code === "INVALID_AMOUNT" || code === "INSUFFICIENT_BALANCE") {
          setRequestError(code);
        } else if (code === "QUOTE_EXPIRED" || code === "QUOTE_CHANGED") {
          markNow(Math.max(Date.now(), Date.parse(step.review.quote.expiresAt)));
          reloadQuotes("review");
        } else {
          setRequestError("UPSTREAM_ERROR");
        }
        return;
      } finally {
        if (request.current === controller) {
          request.current = null;
          setIsRequesting(false);
        }
      }
    }
    dispatch({ type: "confirm", now: clickedAt });
  }

  function reloadQuotes(destination: QuoteDestination) {
    if (!activeSet) return;
    void loadQuotes(
      activeSet.side === "sell"
        ? { side: "sell", amountShares: activeSet.amount, referencePriceIdr: null }
        : { side: "buy", amountIdrx: activeSet.amount, referencePriceIdr: null },
      destination,
    );
  }

  return {
    step,
    form,
    presets,
    isRequesting,
    requestError,
    devnetSignature,
    priceChange,
    offerSummary: offer ? summarizeOffer(offer, now) : null,
    comparison,
    comparisonSummary: comparison ? summarizeOffer(comparison.set, now) : null,
    review,
    isReviewCurrent: review !== null && isCurrentQuote(review.quote, now),
    now,
    submitAmount,
    submitTrade,
    acceptPrice,
    choosePreset,
    openCompare,
    selectQuote,
    openReview,
    confirm,
    backToDetail,
    backToCompare: () => dispatch({ type: "backToCompare" }),
    editAmount,
    reloadQuotes,
    dismissError: () => setRequestError(null),
    headingRef,
    amountInputRef,
  };
}

export type BuyStockController = ReturnType<typeof useBuyStock>;
