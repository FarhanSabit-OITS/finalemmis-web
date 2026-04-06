import { Response } from "../base";

export interface Shop {
  id: string;
  marketId: string;
  levelId: string;
  sectionId: string;
  memberId: string;
  uniqueCode: string;
  shopNumber: string;
  displayName: string | null;
  shopName: string;
  shopType: string;
  subType: string | null;
  categoryTags: string[];
  locationDescription: string | null;
  accessPoints: unknown[];
  hasElectricity: boolean;
  hasWaterSupply: boolean;
  hasStorage: boolean;
  hasAirConditioning: boolean;
  hasDisplayWindow: boolean;
  hasSecurityShutter: boolean;
  electricityMeterNumber: string | null;
  waterMeterNumber: string | null;
  internetConnection: boolean;
  monthlyRent: string | null;
  securityDeposit: string | null;
  maintenanceFee: string | null;
  electricityRate: string | null;
  waterRate: string | null;
  contractStartDate: string | null;
  contractEndDate: string | null;
  paymentDay: number;
  gracePeriodDays: number;
  status: string;
  occupationStatus: string;
  lastRenovation: string | null;
  inspectionDueDate: string | null;
  inventoryValue: string | null;
  createdById: string;
  marketMasterId: string;
  createdAt: string;
  updatedAt: string;
  market: {
    id: string;
    name: string;
    address: string;
    status: string;
  };
  member: {
    id: string;
  };
}

export interface ShopPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export type ShopListResponse = Response<Shop[]> & {
  pagination: ShopPagination;
};
