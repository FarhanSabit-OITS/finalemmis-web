export interface Vendor {
  id: string;
  vendorCode: string;
  businessName: string;
  businessType: string | null;
  businessLicenseNumber: string | null;
  taxIdNumber: string | null;
  vatRegistered: boolean;
  vatNumber: string | null;
  yearsInBusiness: number | null;
  preferredMarkets: string[];
  primaryMarketId?: string | null;
  primaryMarket: VendorMarket | null;
  stakeholder: VendorStakeholder;
  stalls: VendorStall[];
  stats: VendorStats;
  approvedBy: {
    adminId: string;
    marketMasterName: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export type VendorKycStatus =
  | "NOT_SUBMITTED"
  | "PENDING"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "REJECTED"
  | "EXPIRED";

export interface VendorStakeholder {
  id: string;
  kycStatus: VendorKycStatus;
  kycVerifiedAt: string | null;
  businessRating: number | null;
  taxComplianceStatus: string | null;
  user: {
    id: string;
    email: string;
    phone: string | null;
    status: string;
    emailVerified: boolean;
    phoneVerified: boolean;
    lastLogin: string | null;
    profile: {
      firstName: string | null;
      lastName: string | null;
      nationalId: string | null;
      primaryPhone: string | null;
      city: string | null;
      district: string | null;
      profilePictureUrl: string | null;
    } | null;
  };
}

export interface VendorMarket {
  id: string;
  name: string;
  uniqueCode: string;
  address: string | null;
  city: {
    name: string;
    district: {
      name: string;
    };
  } | null;
}

export interface VendorStall {
  id: string;
  stallNumber: string;
  uniqueCode: string;
  displayName: string | null;
  category: string | null;
  stallType: string;
  status: string;
  operationalStatus: string | null;
  dailyRate: string | null;
  monthlyRate: string | null;
  contractStartDate: string | null;
  contractEndDate: string | null;
  shop: {
    shopNumber: string;
    shopName: string | null;
    uniqueCode: string;
  } | null;
  market: {
    name: string;
    uniqueCode: string;
  };
}

export interface VendorStats {
  totalStalls: number;
  activeStalls: number;
  totalGateEntries: number;
  totalTaxPayments: number;
  totalRentContracts: number;
  totalMarketTokens: number;
  totalInvitations: number;
  lastGateEntry: string | null;
}
