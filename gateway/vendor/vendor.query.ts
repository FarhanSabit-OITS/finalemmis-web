import { queryOptions } from "@tanstack/react-query";
import { VendorListFilter } from "../../types/vendor/request";
import { VendorAPI } from "./vendor.api";

export const VendorQuery = {
  all: queryOptions({
    queryKey: ["vendors"],
    queryFn: () => [],
  }),

  list: (params: VendorListFilter) =>
    queryOptions({
      queryKey: [...VendorQuery.all.queryKey, "list", params],
      queryFn: () => VendorAPI.list(params),
      select: ({ data }) => data.data,
    }),
};
