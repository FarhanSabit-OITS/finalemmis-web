import { FacilityListResponse, Facility } from "../../types/facility/dto";
import { FacilityListFilter } from "../../types/facility/request";
import { api } from "../api";

export const FacilityAPI = {
  list: (params?: FacilityListFilter) =>
    api.get<FacilityListResponse>("/facilities", { params }),
  getById: (id: string) =>
    api.get<{ success: boolean; data: Facility }>(`/facilities/${id}`),
};
