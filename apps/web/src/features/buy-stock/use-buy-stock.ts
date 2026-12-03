"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { SupportedSymbol } from "@1stocks/asset-catalog/supported-stocks";
import { amountSchema, parseAmount, type AmountForm } from "./model/buy-schema";
import { buyFlowReducer } from "./model/buy-flow-reducer";
import type { QuoteDestination, QuoteProblem, Step } from "./model/buy-types";
import { isCurrentQuote } from "./model/quote-display";
import { presets, summarizeOffer } from "./model/offer-logic";
import { isQuoteAbort, QuoteRequestError, requestQuotes } from "@/services/quote.service";
import { useQuoteClock } from "./model/use-quote-clock";

const initialStep: Step = { name: "detail" };

export function useBuyStock(symbol: SupportedSymbol) {
  const [step, dispatch] = useReducer(buyFlowReducer, initialStep);
  const [isRequesting, setIsRequesting] = useState(false);
  const [requestError, setRequestError] = useState<QuoteProblem | null>(null);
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
    mutationFn: (input: { amountIdrx: string; signal: AbortSignal }) =>
      requestQuotes({ symbol, amountIdrx: input.amountIdrx, signal: input.signal }),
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

  async function loadQuotes(nominal: string, destination: QuoteDestination) {
    const previous = request.current;
    const controller = new AbortController();
    request.current = controller;
    previous?.abort();
    setRequestError(null);
    setIsRequesting(true);
    try {
      const data = await mutation.mutateAsync({ amountIdrx: nominal, signal: controller.signal });
      if (request.current !== controller || controller.signal.aborted) return;
      const loadedAt = Date.now();
      markNow(loadedAt);
      dispatch({
        type: "quotesLoaded",
        set: { amount: nominal, data },
        destination,
        now: loadedAt,
      });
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
    form.setValue("amount", next);
    dispatch({ type: "editAmount" });
  }

  function choosePreset(value: string) {
    if (!presets.some((preset) => preset.value === value)) return;
    editAmount(value);
  }

  function submitAmount(values: AmountForm) {
    const nominal = parseAmount(values.amount);
    if (!nominal) {
      amountInputRef.current?.focus();
      return;
    }
    void loadQuotes(nominal, "detail");
  }

  function backToDetail() {
    cancelRequest();
    setRequestError(null);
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

  function confirm() {
    if (step.name !== "review") return;
    const clickedAt = Date.now();
    if (!isCurrentQuote(step.review.quote, now)) {
      void loadQuotes(step.review.set.amount, "detail");
      return;
    }
    markNow(clickedAt);
    if (request.current || !isCurrentQuote(step.review.quote, clickedAt)) return;
    dispatch({ type: "confirm", now: clickedAt });
  }

  function reloadQuotes(destination: QuoteDestination) {
    if (!activeSet) return;
    void loadQuotes(activeSet.amount, destination);
  }

  return {
    step,
    form,
    presets,
    isRequesting,
    requestError,
    offerSummary: offer ? summarizeOffer(offer, now) : null,
    comparison,
    comparisonSummary: comparison ? summarizeOffer(comparison.set, now) : null,
    review,
    isReviewCurrent: review !== null && isCurrentQuote(review.quote, now),
    now,
    submitAmount,
    choosePreset,
    openCompare,
    selectQuote,
    openReview,
    confirm,
    backToDetail,
    backToCompare: () => dispatch({ type: "backToCompare" }),
    editAmount,
    reloadQuotes,
    headingRef,
    amountInputRef,
  };
}

export type BuyStockController = ReturnType<typeof useBuyStock>;
