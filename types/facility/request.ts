import { PaginationRequest } from "../base";

export interface FacilityListFilter extends PaginationRequest {
  marketId?: string;
  status?: string;
  occupationStatus?: string;
  facilityType?: string;
  memberId?: string;
}
