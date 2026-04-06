import { City } from "../types";

export const MARKET_TYPES = ["ALL", "WHOLESALE", "RETAIL"] as const;
export const OWNERSHIP_TYPES = ["ALL", "PUBLIC", "PRIVATE", "PPP"] as const;

export type MarketTypeOption = (typeof MARKET_TYPES)[number];
export type OwnershipTypeOption = (typeof OWNERSHIP_TYPES)[number];

export const getCityName = (cityId: string, cities: City[]) =>
  cities.find((c) => c.id === cityId)?.name || "Unknown City";
