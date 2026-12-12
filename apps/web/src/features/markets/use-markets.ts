"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useMarketPrices } from "@/hooks/use-market-prices";
import { getMarkets } from "@/services/markets.service";
import type {
  MarketCategory,
  MarketExchange,
  MarketSortDir,
  MarketSortField,
} from "@/types/markets.types";

const PAGE_SIZE = 20;

export function useMarkets({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<MarketCategory>("all");
  const [exchange, setExchange] = useState<MarketExchange>("all");
  const [sort, setSort] = useState<MarketSortField | null>(null);
  const [dir, setDir] = useState<MarketSortDir>("desc");
  const router = useRouter();
  const priceFor = useMarketPrices();

  const result = useInfiniteQuery({
    queryKey: ["markets", query, category, exchange, sort, dir, PAGE_SIZE],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getMarkets({
        q: query,
        category,
        exchange,
        sort: sort ?? "marketCap",
        dir: sort ? dir : "desc",
        page: pageParam,
        pageSize: PAGE_SIZE,
        signal,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.page * lastPage.pageSize < lastPage.total ? lastPage.page + 1 : undefined,
  });

  const pages = result.data?.pages;
  const items = pages?.flatMap((page) => page.items) ?? [];
  const total = pages?.[0]?.total ?? 0;
  const countsByCategory = pages?.[0]?.countsByCategory;

  function toggleSort(field: MarketSortField) {
    if (sort !== field) {
      setSort(field);
      setDir("desc");
      return;
    }
    if (dir === "desc") {
      setDir("asc");
      return;
    }
    setSort(null);
    setDir("desc");
  }

  function resetFilters() {
    setQuery("");
    setCategory("all");
    setExchange("all");
    router.push("/markets");
  }

  return {
    ...result,
    items,
    priceFor,
    total,
    countsByCategory,
    query,
    setQuery,
    category,
    selectCategory: setCategory,
    exchange,
    selectExchange: setExchange,
    sort,
    dir,
    toggleSort,
    resetFilters,
  };
}
