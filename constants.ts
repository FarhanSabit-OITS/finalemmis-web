import { City, Market, Supplier, Ticket, TicketContext, TicketPriority, Vendor, UserRole, Product, GateToken, ParkingSlot, Requisition, Bid, AssetCCTV, PowerZone, StaffMember, Transaction } from "./types";

export const CITIES: City[] = [
  { id: 'c1', name: 'Kampala' },
  { id: 'c2', name: 'Mbarara' },
  { id: 'c3', name: 'Jinja' },
  { id: 'c4', name: 'Kabale' },
];

export const MARKETS: Market[] = [
  { id: 'm1', cityId: 'c1', name: 'Nakasero Market', type: 'MIXED', ownership: 'PUBLIC', establishmentDate: '1927-01-01' },
  { id: 'm2', cityId: 'c1', name: 'Owino Market', type: 'WHOLESALE', ownership: 'PUBLIC', establishmentDate: '1971-06-15' },
  { id: 'm3', cityId: 'c2', name: 'Mbarara Central', type: 'RETAIL', ownership: 'PPP', establishmentDate: '2010-03-20' },
  { id: 'm4', cityId: 'c3', name: 'Jinja Fresh', type: 'MIXED', ownership: 'PRIVATE', establishmentDate: '2018-11-05' },
];

// Production placeholder: These will be fetched from API in respective modules
export const MOCK_VENDORS: Vendor[] = [];
export const MOCK_SUPPLIERS: Supplier[] = [];
export const MOCK_TICKETS: Ticket[] = [];
export const MOCK_PRODUCTS: Product[] = [];
export const MOCK_TOKENS: GateToken[] = [];
export const MOCK_PARKING_SLOTS: ParkingSlot[] = [];
export const MOCK_REQUISITIONS: Requisition[] = [];
export const MOCK_BIDS: Bid[] = [];
export const MOCK_CCTV: AssetCCTV[] = [];
export const MOCK_POWER: PowerZone[] = [];
export const MOCK_STAFF: StaffMember[] = [];
export const MOCK_TRANSACTIONS: Transaction[] = [];