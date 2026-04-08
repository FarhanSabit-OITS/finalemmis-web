import { PaginatedResponse } from "../../types/base";
import { Vendor } from "../../types/vendor/dto";
import { VendorListFilter } from "../../types/vendor/request";
import { api } from "../api";

export const VendorAPI = {
  list: (params: VendorListFilter) =>
    api.get<PaginatedResponse<Vendor, "vendors">>("/vendors", { params }),

  delete: (id: string) => api.delete(`/vendors/${id}`),
};
