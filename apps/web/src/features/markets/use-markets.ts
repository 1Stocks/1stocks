"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMarkets } from "@/services/markets.service";
import type {
  MarketCategory,
  MarketExchange,
  MarketSortDir,
  MarketSortField,
} from "@/types/markets.types";

export function useMarkets({
  initialQuery = "",
  initialPage = 1,
}: {
  initialQuery?: string;
  initialPage?: number;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<MarketCategory>("all");
  const [exchange, setExchange] = useState<MarketExchange>("all");
  const [sort, setSort] = useState<MarketSortField>("marketCap");
  const [dir, setDir] = useState<MarketSortDir>("desc");
  const [page, setPage] = useState(initialPage);
  const pageSize = 8;
  const router = useRouter();

  const result = useQuery({
    queryKey: ["markets", query, category, exchange, sort, dir, page, pageSize],
    queryFn: ({ signal }) =>
      getMarkets({
        q: query,
        category,
        exchange,
        sort,
        dir,
        page,
        pageSize,
        signal,
      }),
  });

  function toggleSort(field: MarketSortField) {
    if (sort === field) {
      setDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSort(field);
      setDir(field === "name" ? "asc" : "desc");
    }
    setPage(1);
  }

  function selectCategory(next: MarketCategory) {
    setCategory(next);
    setPage(1);
  }

  function selectExchange(next: MarketExchange) {
    setExchange(next);
    setPage(1);
  }

  function resetFilters() {
    setQuery("");
    setCategory("all");
    setExchange("all");
    setPage(1);
    router.push("/markets");
  }

  return {
    ...result,
    query,
    setQuery,
    category,
    selectCategory,
    exchange,
    selectExchange,
    sort,
    dir,
    toggleSort,
    page,
    setPage,
    pageSize,
    resetFilters,
  };
}
