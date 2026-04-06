import { PaginationRequest } from "../base";

export interface ShopListFilter extends PaginationRequest {
  marketId?: string;
  status?: string;
  occupationStatus?: string;
  shopType?: string;
  memberId?: string;
}
