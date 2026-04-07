import { queryOptions } from "@tanstack/react-query";
import { MarketListFilter } from "../../types/market/request";
import { MarketAPI } from "./market";

export const MarketQuery = {
  all: queryOptions({
    queryKey: ["markets"],
    queryFn: () => [],
  }),

  list: (params?: MarketListFilter) =>
    queryOptions({
      queryKey: [...MarketQuery.all.queryKey, "list", params],
      queryFn: () => MarketAPI.list(params),
      select: (response) => response.data.data,
    }),
};