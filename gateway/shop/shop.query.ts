import { queryOptions } from "@tanstack/react-query";
import { ShopListFilter } from "../../types/shop/request";
import { ShopAPI } from "./shop";

export const ShopQuery = {
  all: queryOptions({
    queryKey: ["shops"],
    queryFn: () => [],
  }),

  list: (params?: ShopListFilter) =>
    queryOptions({
      queryKey: [...ShopQuery.all.queryKey, "list", params],
      queryFn: () => ShopAPI.list(params),
      select: (response) => response.data,
    }),

  getById: (id: string) =>
    queryOptions({
      queryKey: [...ShopQuery.all.queryKey, "detail", id],
      queryFn: () => ShopAPI.getById(id),
      select: (response) => response.data,
    }),
};
