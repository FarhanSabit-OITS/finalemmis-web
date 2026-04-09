import { useQuery } from "@tanstack/react-query";
import { FacilityListFilter } from "../../types/facility/request";
import { FacilityQuery } from "./facility.query";

export const useFacilityList = (params?: FacilityListFilter) =>
  useQuery(FacilityQuery.list(params));

export const useFacilityDetail = (id: string) =>
  useQuery(FacilityQuery.getById(id));
