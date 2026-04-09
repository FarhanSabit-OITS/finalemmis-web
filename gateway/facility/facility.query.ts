import { queryOptions } from "@tanstack/react-query";
import { FacilityListFilter } from "../../types/facility/request";
import { FacilityAPI } from "./facility";

export const FacilityQuery = {
  all: queryOptions({
    queryKey: ["facilities"],
    queryFn: () => [],
  }),

  list: (params?: FacilityListFilter) =>
    queryOptions({
      queryKey: [...FacilityQuery.all.queryKey, "list", params],
      queryFn: () => FacilityAPI.list(params),
      select: (response) => response.data,
    }),

  getById: (id: string) =>
    queryOptions({
      queryKey: [...FacilityQuery.all.queryKey, "detail", id],
      queryFn: () => FacilityAPI.getById(id),
      select: (response) => response.data,
    }),
};
