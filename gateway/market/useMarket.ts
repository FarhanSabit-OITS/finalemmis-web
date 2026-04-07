import { useQuery } from "@tanstack/react-query";
import { MarketListFilter } from "../../types/market/request";
import { MarketQuery } from "./market.query";

export const useMarketList = (params?: MarketListFilter) =>
  useQuery(MarketQuery.list(params));
