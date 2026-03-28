
import React, { useState, useEffect } from 'react';
import { Vendor, UserRole, Transaction, VendorData, VendorFilters, VendorPagination } from '../types';
import { MOCK_VENDORS, CITIES, MARKETS } from '../constants';
import { ApiService } from '../services/api';
import { PaymentGateway } from './PaymentGateway';
import { VendorKYCForm } from './VendorKYCForm';
import { VendorDetailsModal } from './VendorDetailsModal';
import { AddVendorModal } from './AddVendorModal';
import { VendorTable } from './VendorTable';
import {
  Search, QrCode, Ban, CheckCircle, Gavel, Power, CreditCard, Download, X,
  FileText, Save, AlertTriangle, UserPlus, Building2, Loader2,
  Layers, DollarSign, ShieldAlert, Mail, MapPin, Tag, Phone
} from 'lucide-react';
import { Button } from './ui/Button';

interface VendorModuleProps {
  userRole?: UserRole;
  currentUserId?: string;
  marketId?: string;
}

export const VendorModule: React.FC<VendorModuleProps> = ({ userRole = UserRole.USER, currentUserId, marketId }) => {
  const [vendors, setVendors] = useState<Vendor[]>(MOCK_VENDORS);
  const [isLoading, setIsLoading] = useState(false);

  // Toolbar Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedMarket, setSelectedMarket] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [rentDueFilter, setRentDueFilter] = useState('ALL');

  // Modals
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [qrModalVendor, setQrModalVendor] = useState<Vendor | null>(null);
  const [paymentVendor, setPaymentVendor] = useState<{ id: string, amount: number, name: string } | null>(null);
  const [showAddVendorModal, setShowAddVendorModal] = useState(false);

  const isAdmin = userRole === UserRole.SUPER_ADMIN || userRole === UserRole.MARKET_ADMIN;
  const isSuperAdmin = userRole === UserRole.SUPER_ADMIN;
  const isMarketAdmin = userRole === UserRole.MARKET_ADMIN;

  // State for SuperAdmin view
  const [superVendors, setSuperVendors] = useState<VendorData[]>([]);
  const [superVendorLoading, setSuperVendorLoading] = useState(false);
  const [superVendorError, setSuperVendorError] = useState<string | null>(null);
  const [superVendorFilters, setSuperVendorFilters] = useState<VendorFilters>({
    page: 1,
    limit: 10,
    sortBy: 'vendorCode',
    order: 'desc'
  });
  const [superVendorPagination, setSuperVendorPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 10,
    hasNext: false,
    hasPrev: false
  });

  const getMarketName = (id: string) => MARKETS.find(m => m.id === id)?.name || id;

  // New fetch for SuperAdmin
  const fetchSuperVendors = async () => {
    try {
      setSuperVendorLoading(true);
      setSuperVendorError(null);
      const response = await ApiService.superadmin.getAllVendors(superVendorFilters);

      if (response.data.success) {
        setSuperVendors(response.data.data.vendors);
        setSuperVendorPagination(response.data.data.pagination);
      }
    } catch (error: any) {
      console.error('Error fetching vendors:', error);
      setSuperVendorError(error.response?.data?.message || 'Failed to load vendors');
    } finally {
      setSuperVendorLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchSuperVendors();
    }
  }, [isAdmin, superVendorFilters]);

  // Handle SuperAdmin Filter Change
  const handleSuperFilterChange = (key: keyof VendorFilters, value: any) => {
    setSuperVendorFilters(prev => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1
    }));
  };

  // Fetch vendors from API
  const fetchVendors = async () => {
    setIsLoading(true);
    try {
      console.log('📥 Fetching vendors from API...');
      const response = await ApiService.vendors.getAll();
      console.log('📦 Vendors response:', response);

      // Handle different response structures
      let vendorsData: any = response.data;
      if (vendorsData && typeof vendorsData === 'object' && vendorsData.data) {
        vendorsData = vendorsData.data;
      }

      if (Array.isArray(vendorsData)) {
        setVendors(vendorsData);
        console.log('✅ Loaded', vendorsData.length, 'vendors');
      } else {
        console.warn("Vendors data is not an array:", vendorsData);
      }
    } catch (error: any) {
      console.warn("Backend API error:", error.message);
      console.warn("Using mock data as fallback");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const filteredVendors = vendors.filter(v => {
    if (isMarketAdmin && marketId && v.marketId !== marketId) return false;

    const term = searchTerm.toLowerCase();
    const matchesSearch = v.name.toLowerCase().includes(term) ||
      v.shopNumber.toLowerCase().includes(term) ||
      (v.email && v.email.toLowerCase().includes(term));

    const matchesStatus = statusFilter === 'ALL' || v.status === statusFilter;
    const matchesMarket = selectedMarket ? v.marketId === selectedMarket : true;
    const market = MARKETS.find(m => m.id === v.marketId);
    const matchesCity = selectedCity ? market?.cityId === selectedCity : true;

    let matchesRent = true;
    if (rentDueFilter === '0-50K') matchesRent = v.rentDue >= 0 && v.rentDue <= 50000;
    else if (rentDueFilter === '50K-200K') matchesRent = v.rentDue > 50000 && v.rentDue <= 200000;
    else if (rentDueFilter === '200K+') matchesRent = v.rentDue > 200000;

    return matchesSearch && matchesStatus && matchesMarket && matchesCity && matchesRent;
  });

  const resetAddVendorModal = () => {
    setShowAddVendorModal(false);
  };

  if (isAdmin) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4">
        <VendorTable
          vendors={superVendors}
          loading={superVendorLoading}
          error={superVendorError}
          filters={superVendorFilters}
          pagination={superVendorPagination}
          canDelete={isSuperAdmin}
          onFilterChange={handleSuperFilterChange}
          onRefresh={fetchSuperVendors}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center">
        <div className="flex flex-col md:flex-row gap-3 w-full xl:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search Name or Shop..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
            <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none" value={rentDueFilter} onChange={(e) => setRentDueFilter(e.target.value)}>
              <option value="ALL">All Rent Ranges</option>
              <option value="0-50K">0 - 50K</option>
              <option value="50K-200K">50K - 200K</option>
              <option value="200K+">200K+</option>
            </select>
            {!isMarketAdmin && (
              <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 outline-none" value={selectedCity} onChange={(e) => { setSelectedCity(e.target.value); setSelectedMarket(''); }}>
                <option value="">All Cities</option>
                {CITIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
          </div>
        </div>

        {isAdmin && (
          <Button onClick={() => setShowAddVendorModal(true)} className="w-full xl:w-auto flex items-center justify-center gap-2">
            <UserPlus size={18} /> Add New Vendor
          </Button>
        )}
      </div>

      {/* Vendor Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Vendor Info</th>
              <th className="px-6 py-4">Shop</th>
              <th className="px-6 py-4">Rent Status</th>
              <th className="px-6 py-4">Account Status</th>
              <th className="px-6 py-4 text-right">QR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredVendors.map(vendor => (
              <tr key={vendor.id} className="hover:bg-slate-50 cursor-pointer group" onClick={() => setSelectedVendor(vendor)}>
                <td className="px-6 py-4">
                  <div className="font-bold text-slate-900">{vendor.name}</div>
                  <div className="text-xs text-slate-500">{vendor.email || vendor.gender + ' • ' + vendor.age + 'y'}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-mono text-slate-700 font-bold">{vendor.shopNumber}</div>
                  <div className="text-[10px] text-slate-400 uppercase">{vendor.section || 'General'}</div>
                </td>
                <td className="px-6 py-4">
                  {vendor.rentDue > 0 ? (
                    <span className="text-red-700 bg-red-50 px-2 py-1 rounded-full text-xs font-bold border border-red-100 flex items-center gap-1 w-fit">
                      <AlertTriangle size={12} /> {vendor.rentDue.toLocaleString()}
                    </span>
                  ) : (
                    <span className="text-green-700 bg-green-50 px-2 py-1 rounded-full text-xs font-bold border border-green-100 flex items-center gap-1 w-fit">
                      <CheckCircle size={12} /> Paid
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${vendor.status === 'ACTIVE' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                    {vendor.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={(e) => { e.stopPropagation(); setQrModalVendor(vendor); }} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                    <QrCode size={16} className="text-slate-600" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Vendor Modal - New with Email Verification */}
      <AddVendorModal
        isOpen={showAddVendorModal}
        onClose={resetAddVendorModal}
        onSuccess={() => {
          resetAddVendorModal();
          // Refresh vendors list
          fetchVendors();
        }}
      />

      {selectedVendor && (
        <VendorDetailsModal
          vendor={selectedVendor}
          userRole={userRole}
          onClose={() => setSelectedVendor(null)}
          onUpdateVendor={(u) => setVendors(prev => prev.map(v => v.id === u.id ? u : v))}
          onAuditAction={() => { }}
          onToggleStatus={() => { }}
        />
      )}
    </div>
  );
};
