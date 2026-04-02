import { PaginationRequest } from "../base";
import { VendorKycStatus } from "./dto";

export type VendorListFilter = PaginationRequest & {
  kycStatus?: VendorKycStatus;
  marketId?: string;
  vatRegistered?: boolean;
  sortBy?: "vendorCode" | "businessName" | "createdAt" | "updatedAt";
  order?: "asc" | "desc";
};
