export enum UserRole {
  SUPER_ADMIN = 'SuperAdmin',
  MARKET_ADMIN = 'MarketMaster',
  VENDOR = 'Vendor',
  SUPPLIER = 'Supplier',
  GATE_STAFF = 'GateCounter',
  USER = 'Guest'
}

// Alias for compatibility with new Auth components
export type Role = UserRole;

export enum ApplicationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  UNDER_REVIEW = 'UNDER_REVIEW'
}

export enum TicketPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum TicketContext {
  SUPPORT = 'SUPPORT',
  ASSET = 'ASSET',
  SUPPLY = 'SUPPLY',
  COMPLAINT = 'COMPLAINT'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  kycStatus?: ApplicationStatus;
  marketId?: string; // RBAC: Links admin/staff to a specific market
}

// Extended interface for the new App.tsx logic
export interface UserProfile extends User {
  isVerified?: boolean;
  mfaEnabled?: boolean;
  profileImage?: string;
  isVendor?: boolean;
  vendorId?: string; // UUID of the vendor record
  stalls?: Array<{ id: string; stallNumber: string; uniqueCode: string }>;
  settings?: {
    lowStockThreshold?: number;
    criticalStockThreshold?: number;
    notifications?: {
      email: boolean;
      browser: boolean;
      sms: boolean;
    }
  };
}

export interface Market {
  id: string;
  name: string;
  cityId: string;
  type: 'WHOLESALE' | 'RETAIL' | 'MIXED';
  ownership: 'PUBLIC' | 'PRIVATE' | 'PPP';
  establishmentDate: string; // ISO Date string
  capacity?: number;
  primaryProducts?: string[];
}

export interface City {
  id: string;
  name: string;
}

export interface Vendor {
  id: string;
  name: string;
  shopNumber: string;
  marketId: string;
  status: 'ACTIVE' | 'SUSPENDED';
  rentDue: number;
  vatDue?: number;
  gender: 'MALE' | 'FEMALE';
  age: number;
  productsCount: number;
  kycVerified: boolean;
  notes?: string;
  joinedDate?: string;
  city?: string;
  market?: string;
  level?: string;
  section?: string;
  storeType?: string;
  ownershipType?: string;
  email?: string;
  phone?: string;
}

export interface Supplier {
  id: string;
  companyName: string;
  rating: number; // 0-5
  totalRatings: number;
  kycVerified: boolean;
  categories: string[];
  trustScore?: number; // AI Generated
  email?: string;
  status?: string;
  warehouseLocation?: string;
  suppliedItemsCount?: number;
  walletBalance?: number;
  totalRevenue?: number;
  pendingPayouts?: number;
  showcase?: SupplierShowcaseItem[];
}

export interface SupplierShowcaseItem {
  id: string;
  name: string;
  description: string;
  priceRange: string;
  category: string;
}

export interface Requisition {
  id: string;
  vendorId: string;
  vendorName: string;
  marketId: string;
  items: { name: string; qty: number; unit: string }[];
  status: 'OPEN' | 'BIDDING' | 'FULFILLED' | 'CANCELLED';
  createdAt: string;
  deadline: string;
  budget?: number;
  description?: string;
  bids?: Bid[];
  itemName?: string; // For compatibility
  quantity?: number; // For compatibility
  unit?: string; // For compatibility
}

export interface Bid {
  id: string;
  requisitionId: string;
  supplierId: string;
  supplierName: string;
  amount: number;
  deliveryDate: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  aiTrustScore: number;
}

export interface Ticket {
  id: string;
  title: string;
  description?: string;
  context: TicketContext;
  priority: TicketPriority;
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';
  assignedTo?: string;
  summary?: string; // AI Generated summary
  createdAt: string;
  createdByRole?: UserRole; // To filter for non-admins
  creatorId?: string;
  creatorName?: string;
  marketId?: string; // RBAC: Ticket belongs to a market context
  attachmentUrl?: string;
  assetType?: string;
  assignedToId?: string;
  assignedToName?: string;
}

export interface Transaction {
  id: string;
  entityId?: string; // Link to Vendor or Supplier ID
  date: string;
  amount: number;
  taxAmount?: number; // VAT or Levy portion
  netAmount?: number; // Amount without tax
  type: 'RENT' | 'VAT' | 'TAX' | 'SUPPLY_PAYMENT' | 'INCOME' | 'GATE_FEE' | 'EXPENDITURE' | 'WITHDRAWAL' | 'SALE_REVENUE' | 'SERVICE_CHARGE' | 'FINE' | 'UTILITY' | 'LEVY';
  status: 'PAID' | 'PENDING' | 'OVERDUE' | 'ESCROW' | 'SUCCESS' | 'FAILED' | 'FLAGGED' | 'REMITTED';
  method: 'MTN_MOMO' | 'AIRTEL_MONEY' | 'BANK' | 'CASH' | 'WALLET' | 'CARD' | 'VISA';
  reference?: string;
  referenceId?: string;
  direction?: 'IN' | 'OUT';
  verifiedBy?: string;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  type: 'REGULAR' | 'VISITOR';
  category: 'TRUCK' | 'VAN' | 'BIKE' | 'CAR';
  ownerName?: string;
  phone?: string;
  status: 'INSIDE' | 'OUTSIDE';
  parkedAt?: string; // Slot ID
  lastEntry?: string;
}

export interface ParkingSlot {
  id: string;
  number: string;
  zone: 'A' | 'B' | 'C' | 'ALPHA' | 'BETA' | 'GAMMA'; // A=Trucks, B=Cars, C=Bikes
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';
  vehiclePlate?: string;
}

export interface Product {
  id: string;
  stallId: string;
  name: string;
  description?: string;
  category: string;
  subCategory?: string | null;
  unit: string;
  price: string | number;
  costPrice: string | number;
  wholesalePrice: string | number;
  sku: string;
  barcode: string;
  currentStock: string | number;
  minStockLevel: string | number;
  maxStockLevel: string | number;
  isActive: boolean;
  isApproved: boolean;
  supplierId?: string | null;
  metadata?: any;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  stall?: any;
  supplier?: any;
  createdBy?: { id: string; email: string };
  stockStatus?: 'NORMAL' | 'LOW_STOCK' | 'CRITICAL_STOCK';
  stock?: number;
  vendor?: string;
  status?: 'HEALTHY' | 'LOW' | 'CRITICAL' | 'PENDING_APPROVAL';
  isFeatured?: boolean;
}

export interface ProductFilter {
  category?: string;
  subCategory?: string;
  isActive?: boolean;
  isApproved?: boolean;
  page?: number;
  limit?: number;
}

export interface ProductPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface ProductListResponse {
  success: boolean;
  data: Product[];
  pagination: ProductPagination;
}

export interface BulkUploadResult {
  totalRows: number;
  createdCount: number;
  updatedCount: number;
  failedCount: number;
  errors: Array<{ row: number; message: string }>;
  createdProducts: Array<{ id: string; name: string; sku: string }>;
}

export interface Sale {
  id: string;
  date: string;
  items: { productId: string; name: string; qty: number; price: number }[];
  totalAmount: number;
  taxAmount?: number;
  paymentMethod: 'CASH' | 'MOMO' | 'CARD';
}

export interface GateToken {
  id: string;
  code: string;
  type: 'ENTRY' | 'EXIT';
  entityName: string; // Vehicle Plate or Person Name
  status: 'ACTIVE' | 'USED' | 'EXPIRED';
  generatedAt: string;
  exitAt?: string; // For duration calc
  durationMinutes?: number;
  generatedBy: string;
  associatedFee?: number; // Total Fee
  taxAmount?: number; // Calculated VAT
  overstayFee?: number;
  paymentStatus?: 'PAID' | 'PENDING';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  timestamp: string;
  read: boolean;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  vendorName: string;
  items: OrderItem[];
  total: number;
  status: 'PENDING' | 'DISPATCHED' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
  type: 'INCOMING' | 'OUTGOING';
  tags?: string[];
}

// --- New Types for Asset Management ---

export interface AssetCCTV {
  id: string;
  name: string;
  location: string;
  marketId: string; // RBAC
  status: 'ONLINE' | 'OFFLINE' | 'RECORDING';
  lastMaintenance: string;
}

export interface PowerZone {
  id: string;
  floor: string;
  marketId: string; // RBAC
  status: 'STABLE' | 'OUTAGE' | 'FLUCTUATING';
  load: number; // Percentage
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'SECURITY' | 'CLEANER' | 'MAINTENANCE' | 'ADMIN';
  shift: 'MORNING' | 'AFTERNOON' | 'NIGHT';
  status: 'ON_DUTY' | 'OFF_DUTY' | 'LEAVE';
  phone: string;
  marketId: string;
}

export interface StockLog {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  vendor: string;
  type: 'INBOUND' | 'OUTBOUND';
  timestamp: string;
  inspector: string;
  status: 'VERIFIED' | 'FLAGGED' | 'PENDING';
}

export interface ManifestItem {
  id: string;
  vendorId: string;
  vendorName: string;
  itemName: string;
  qty: number;
  estPrice: number;
  paid: boolean;
}

export interface BridgeLogistics {
  id: string;
  dispatchDate: string;
  status: 'PREPARING' | 'EN_ROUTE' | 'COMPLETED';
  capacity: number;
  items: ManifestItem[];
}

// --- SuperAdmin Vendor Management Types ---

export type KycStatus = 'NOT_SUBMITTED' | 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';

export interface VendorStakeholder {
  id: string;
  kycStatus: KycStatus;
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

export interface VendorData {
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

export interface VendorPagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface VendorListResponse {
  success: boolean;
  data: {
    vendors: VendorData[];
    pagination: VendorPagination;
  };
}

export interface VendorFilters {
  page?: number;
  limit?: number;
  search?: string;
  kycStatus?: KycStatus;
  marketId?: string;
  vatRegistered?: boolean;
  sortBy?: 'vendorCode' | 'businessName' | 'createdAt' | 'updatedAt';
  order?: 'asc' | 'desc';
}

// === PAYMENT MODULE TYPES ===

export enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED',
  FAILED = 'FAILED'
}

export enum PaymentMethod {
  MTN_MOMO = 'MTN_MOMO',
  AIRTEL_MONEY = 'AIRTEL_MONEY',
  CARD = 'CARD',
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER'
}

export enum PaymentType {
  RENT = 'RENT',
  TAX = 'TAX',
  VAT = 'VAT',
  LEVY = 'LEVY'
}

export interface PaymentSummary {
  vendor?: {
    id: string;
    name: string;
    market: string;
    phone: string;
  };
  totalRentDue: number;
  totalTaxDue: number;
  totalPaidThisMonth: number;
  totalOverdue: number;
  totalPending?: number;
  totalOutstanding?: number;
  totalPaid?: number;
  nextPaymentDue: string | null;
  obligations?: RentPayment[];
}

export interface RentPayment {
  id: string;
  contractId: string;
  amount: number;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  paymentDate?: string;
  status: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  isLate: boolean;
  gracePeriodDays: number;
  lateFee?: number;
  shopNumber: string;
  landlordName: string;
  paidAmount?: number;
  outstandingAmount?: number;
  periodLabel?: string;
  daysOverdue?: number;
  installments?: Array<{
    id: string;
    amount: number;
    paymentDate: string;
    method: string;
    reference: string;
    documentId?: string | null;
  }>;
  notes?: string | null;
}

export interface TaxPayment {
  id: string;
  vendorId: string;
  amount: number;
  taxType: PaymentType;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  paymentDate?: string;
  status: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  taxRate: number;
  taxableAmount: number;
}

export interface PaymentHistory {
  id: string;
  type: PaymentType;
  amount: number;
  paymentDate: string;
  status: PaymentStatus;
  method: PaymentMethod;
  transactionId: string;
  description: string;
  reference: string;
}

export interface InvoiceData {
  invoiceNumber: string;
  vendorId: string;
  vendorName: string;
  items: Array<{
    description: string;
    amount: number;
    type: PaymentType;
    period?: string;
  }>;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  dueDate: string;
  generatedAt: string;
}

export interface AdminPaymentCollections {
  totalRevenue: number;
  monthlyRevenue: number;
  pendingPayments: number;
  overduePayments: number;
  collectionRate: number; // Percentage
  topPayingVendors: Array<{
    vendorId: string;
    vendorName: string;
    totalPaid: number;
  }>;
  recentPayments: PaymentHistory[];
}

export interface OutstandingPayment {
  vendorId: string;
  vendorName: string;
  shopNumber: string;
  amountDue: number;
  dueDate: string;
  daysOverdue: number;
  paymentType: PaymentType;
  lastReminderSent?: string;
  status?: PaymentStatus | string;
  periodLabel?: string;
}

export interface AdminVendorPaymentRow {
  vendorId: string;
  vendorCode: string;
  vendorName: string;
  marketId: string | null;
  marketName: string;
  shopNumbers: string[];
  totalOutstanding: number;
  totalPaid: number;
  overdueAmount: number;
  pendingAmount: number;
  paymentStatus: 'PAID' | 'PENDING' | 'OVERDUE';
}

export interface AdminVendorPaymentListResponse {
  rows: AdminVendorPaymentRow[];
  pagination: VendorPagination;
}

export interface OutstandingPaymentListResponse {
  rows: OutstandingPayment[];
  pagination: VendorPagination;
}
