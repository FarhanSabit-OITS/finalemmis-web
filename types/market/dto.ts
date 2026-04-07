export interface Market {
  id: string;
  cityId: string;
  name: string;
  uniqueCode: string;
  displayName: string | null;
  description: string | null;
  address: string;
  marketType: 'PERMANENT' | 'TEMPORARY' | 'MOBILE';
  categories: string[];
  totalLevels: number;
  totalSections: number;
  totalShops: number;
  totalStalls: number;
  occupiedShops: number;
  occupiedStalls: number;
  maxCapacity: number | null;
  openingTime: string;
  closingTime: string;
  operatingDays: string[];
  is24Hours: boolean;
  holidaySchedule: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  website: string | null;
  managerName: string | null;
  averageRent: number | null;
  securityDeposit: number | null;
  monthlyMaintenanceFee: number | null;
  status: 'ACTIVE' | 'INACTIVE' | 'UNDER_MAINTENANCE';
  establishmentDate: string | null;
  lastRenovation: string | null;
  notes: string | null;
  createdByAdminId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MarketPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface MarketListResponse {
  markets: Market[];
  pagination: MarketPagination;
}

export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}