import React from 'react';
import { VendorData, VendorFilters, VendorPagination, KycStatus } from '../types';
import { Search, ChevronLeft, ChevronRight, Loader2, Users, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';

interface VendorTableProps {
    vendors: VendorData[];
    loading: boolean;
    error: string | null;
    filters: VendorFilters;
    pagination: VendorPagination;
    onFilterChange: (key: keyof VendorFilters, value: any) => void;
}

export const VendorTable: React.FC<VendorTableProps> = ({
    vendors,
    loading,
    error,
    filters,
    pagination,
    onFilterChange
}) => {
    const getKycStatusBadge = (status: KycStatus) => {
        const styles = {
            VERIFIED: 'bg-green-100 text-green-700',
            PENDING: 'bg-amber-100 text-amber-700',
            UNDER_REVIEW: 'bg-blue-100 text-blue-700',
            REJECTED: 'bg-red-100 text-red-700',
            NOT_SUBMITTED: 'bg-slate-100 text-slate-600',
            EXPIRED: 'bg-orange-100 text-orange-700'
        };

        const icons = {
            VERIFIED: <CheckCircle size={12} />,
            PENDING: <Clock size={12} />,
            UNDER_REVIEW: <AlertTriangle size={12} />,
            REJECTED: <XCircle size={12} />,
            NOT_SUBMITTED: <Clock size={12} />,
            EXPIRED: <XCircle size={12} />
        };

        return (
            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-fit ${styles[status]}`}>
                {icons[status]}
                {status.replace('_', ' ')}
            </span>
        );
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 bg-slate-50">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Users className="text-blue-600" size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 text-lg">Vendor Management</h3>
                            <p className="text-xs text-slate-500">Total: {pagination.totalCount} vendors</p>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search vendor code, name, email..."
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            value={filters.search || ''}
                            onChange={(e) => onFilterChange('search', e.target.value)}
                        />
                    </div>

                    {/* KYC Status Filter */}
                    <select
                        className="px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        value={filters.kycStatus || ''}
                        onChange={(e) => onFilterChange('kycStatus', e.target.value || undefined)}
                    >
                        <option value="">All KYC Status</option>
                        <option value="VERIFIED">Verified</option>
                        <option value="PENDING">Pending</option>
                        <option value="UNDER_REVIEW">Under Review</option>
                        <option value="REJECTED">Rejected</option>
                        <option value="NOT_SUBMITTED">Not Submitted</option>
                        <option value="EXPIRED">Expired</option>
                    </select>

                    {/* VAT Filter */}
                    <select
                        className="px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
                        value={filters.vatRegistered === undefined ? '' : filters.vatRegistered.toString()}
                        onChange={(e) => onFilterChange('vatRegistered', e.target.value === '' ? undefined : e.target.value === 'true')}
                    >
                        <option value="">All VAT Status</option>
                        <option value="true">VAT Registered</option>
                        <option value="false">Not Registered</option>
                    </select>

                    {/* Sort */}
                    <div className="flex gap-2">
                        <select
                            className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
                            value={filters.sortBy || 'vendorCode'}
                            onChange={(e) => onFilterChange('sortBy', e.target.value)}
                        >
                            <option value="vendorCode">Vendor Code</option>
                            <option value="businessName">Business Name</option>
                            <option value="createdAt">Created Date</option>
                        </select>
                        <button
                            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white hover:bg-slate-50"
                            onClick={() => onFilterChange('order', filters.order === 'asc' ? 'desc' : 'asc')}
                            title={filters.order === 'asc' ? 'Ascending' : 'Descending'}
                        >
                            {filters.order === 'asc' ? '↑' : '↓'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="animate-spin text-blue-600" size={32} />
                        <span className="ml-3 text-slate-600">Loading vendors...</span>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center py-12">
                        <AlertTriangle className="text-red-600" size={32} />
                        <span className="ml-3 text-red-600">{error}</span>
                    </div>
                ) : vendors.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                        <Users size={48} className="mx-auto mb-3 opacity-50" />
                        <p>No vendors found</p>
                    </div>
                ) : (
                    <table className="w-full text-sm text-left">
                        <thead className="bg-white text-slate-500 font-medium border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-3">Vendor Code</th>
                                <th className="px-6 py-3">Business Name</th>
                                <th className="px-6 py-3">Email</th>
                                <th className="px-6 py-3">KYC Status</th>
                                <th className="px-6 py-3">Primary Market</th>
                                <th className="px-6 py-3">Stalls</th>
                                <th className="px-6 py-3">VAT</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {vendors.map((vendor) => (
                                <tr key={vendor.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 font-mono text-xs font-bold text-blue-600">
                                        {vendor.vendorCode}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-900">{vendor.businessName}</div>
                                        {vendor.businessType && (
                                            <div className="text-xs text-slate-500">{vendor.businessType}</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">
                                        {vendor.stakeholder.user.email}
                                    </td>
                                    <td className="px-6 py-4">
                                        {getKycStatusBadge(vendor.stakeholder.kycStatus)}
                                    </td>
                                    <td className="px-6 py-4">
                                        {vendor.primaryMarket ? (
                                            <div>
                                                <div className="font-medium text-slate-900">{vendor.primaryMarket.name}</div>
                                                <div className="text-xs text-slate-500">{vendor.primaryMarket.uniqueCode}</div>
                                            </div>
                                        ) : (
                                            <span className="text-slate-400 italic">No market</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-slate-900">{vendor.stats.activeStalls}</span>
                                            <span className="text-xs text-slate-500">/ {vendor.stats.totalStalls}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {vendor.vatRegistered ? (
                                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-bold">
                                                REGISTERED
                                            </span>
                                        ) : (
                                            <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold">
                                                NO
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination */}
            {!loading && !error && vendors.length > 0 && (
                <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                    <div className="text-sm text-slate-600">
                        Showing {((pagination.currentPage - 1) * pagination.limit) + 1} to{' '}
                        {Math.min(pagination.currentPage * pagination.limit, pagination.totalCount)} of{' '}
                        {pagination.totalCount} vendors
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Page size selector */}
                        <select
                            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                            value={filters.limit || 10}
                            onChange={(e) => onFilterChange('limit', parseInt(e.target.value))}
                        >
                            <option value="10">10 per page</option>
                            <option value="20">20 per page</option>
                            <option value="50">50 per page</option>
                        </select>

                        {/* Page navigation */}
                        <div className="flex gap-1">
                            <button
                                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={!pagination.hasPrev}
                                onClick={() => onFilterChange('page', pagination.currentPage - 1)}
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <div className="px-4 py-1.5 border border-slate-300 rounded-lg text-sm bg-white">
                                Page {pagination.currentPage} of {pagination.totalPages}
                            </div>
                            <button
                                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={!pagination.hasNext}
                                onClick={() => onFilterChange('page', pagination.currentPage + 1)}
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
