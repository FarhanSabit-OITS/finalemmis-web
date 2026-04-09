import { Response } from "../base";

export interface User {
  id: string;
  email: string;
  phone: string;
}

export interface Stakeholder {
  id: string;
  userId: string;
  stakeholderType: string;
  kycStatus: string;
  kycSubmittedAt: string | null;
  kycVerifiedAt: string | null;
  kycVerifiedByAdminId: string | null;
  kycDocuments: unknown | null;
  bankAccountDetails: unknown | null;
  taxComplianceStatus: string;
  businessRating: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  user: User;
}

export interface Member {
  id: string;
  stakeholderId: string;
  membershipNumber: string;
  membershipType: string;
  membershipSince: string;
  membershipExpiry: string | null;
  businessName: string;
  businessType: string;
  registrationNumber: string;
  taxIdNumber: string;
  tradeLicenseNumber: string;
  yearsInBusiness: number | null;
  stakeholder: Stakeholder;
}

export interface Facility {
  id: string;
  marketId: string;
  levelId: string;
  sectionId: string;
  memberId: string;
  uniqueCode: string;
  unitNumber: string;
  displayName: string | null;
  facilityName: string;
  facilityType: string;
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
  member: Member;
}

export interface FacilityPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export type FacilityListResponse = Response<Facility[]> & {
  pagination: FacilityPagination;
};
