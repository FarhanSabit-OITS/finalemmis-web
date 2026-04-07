import { mutationOptions } from "@tanstack/react-query";
import { VendorAPI } from "./vendor.api";

export const VendorMutation = {
  delete: mutationOptions({
    mutationFn: (id: string) => VendorAPI.delete(id),
  }),
};
