import { useQuery } from "@tanstack/react-query";
import { ShopListFilter } from "../../types/shop/request";
import { ShopQuery } from "./shop.query";

export const useShopList = (params?: ShopListFilter) =>
  useQuery(ShopQuery.list(params));

export const useShopDetail = (id: string) =>
  useQuery(ShopQuery.getById(id));
