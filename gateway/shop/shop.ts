import { ShopListResponse } from "../../types/shop/dto";
import { ShopListFilter } from "../../types/shop/request";
import { api } from "../api";

export const ShopAPI = {
  list: (params?: ShopListFilter) =>
    api.get<ShopListResponse>("/shops", { params }),
};
