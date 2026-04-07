import { ApiResponse, MarketListResponse } from "../../types/market/dto";
import { MarketListFilter } from "../../types/market/request";
import { api } from "../api";

export const MarketAPI = {
  list: (params?: MarketListFilter) =>
    api.get<ApiResponse<MarketListResponse>>("/markets", { params }),
};