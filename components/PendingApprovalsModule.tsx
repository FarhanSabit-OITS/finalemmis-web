import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/api';
import { VendorData } from '../types';
import {
    Users, CheckCircle2, Search,
    Mail, Calendar, Building2, ExternalLink,
    Loader2, BadgeCheck, AlertCircle, Trash2
} from 'lucide-react';
import { Card } from './ui/Card';

export const PendingApprovalsModule: React.FC = () => {
    const [vendors, setVendors] = useState<VendorData[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [processingAction, setProcessingAction] = useState<'approve' | 'reject' | null>(null);

    const fetchPendingVendors = async () => {
        setLoading(true);
        try {
            const response = await ApiService.superadmin.getAllVendors({
                kycStatus: 'UNDER_REVIEW'
            });
            if (response.data.success) {
                setVendors(response.data.data.vendors);
            }
        } catch (err) {
            console.error('Failed to fetch pending vendors:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingVendors();
    }, []);

    const handleApprove = async (userId: string) => {
        setProcessingId(userId);
        setProcessingAction('approve');
        try {
            await ApiService.superadmin.approveVendor(userId);
            setVendors(vendors.filter(v => v.stakeholder.user.id !== userId));
            alert("Registration approved successfully!");
        } catch (err: any) {
            alert("Approval failed: " + (err.response?.data?.message || "Unknown error"));
        } finally {
            setProcessingId(null);
            setProcessingAction(null);
        }
    };

    const handleReject = async (userId: string) => {
        setProcessingId(userId);
        setProcessingAction('reject');
        try {
            await ApiService.superadmin.rejectVendor(userId);
            setVendors(vendors.filter(v => v.stakeholder.user.id !== userId));
            alert("Registration rejected successfully!");
        } catch (err: any) {
            alert("Rejection failed: " + (err.response?.data?.message || "Unknown error"));
        } finally {
            setProcessingId(null);
            setProcessingAction(null);
        }
    };

    const filteredVendors = vendors.filter(v =>
        v.stakeholder?.user?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.businessName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
                <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Decrypting Registry...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        Registrations <span className="bg-amber-100 text-amber-700 text-xs px-2.5 py-1 rounded-full">{vendors.length} PENDING</span>
                    </h2>
                    <p className="text-slate-500 text-sm font-medium mt-1">Review and approve or reject new market registration requests.</p>
                </div>
                <button
                    onClick={fetchPendingVendors}
                    className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm"
                >
                    Refresh Ledger
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 flex flex-col gap-6">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-[20px] outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all font-medium text-slate-700 shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {filteredVendors.length === 0 ? (
                        <div className="bg-white border border-slate-200 rounded-[32px] p-20 text-center shadow-sm">
                            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                <BadgeCheck size={40} className="text-slate-300" />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 mb-2">Registry Clear</h3>
                            <p className="text-slate-500 max-w-xs mx-auto text-sm leading-relaxed">All pending entries have been processed. New requests will appear here once verified via email.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {filteredVendors.map((vendor) => (
                                <Card
                                    key={vendor.id}
                                    className="p-6 border-none shadow-sm hover:shadow-md transition-all group overflow-hidden relative rounded-[28px]"
                                >
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-400"></div>
                                    <div className="flex flex-col sm:flex-row justify-between gap-6">
                                        <div className="flex gap-5">
                                            <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                                <Users size={28} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h4 className="text-lg font-black text-slate-900 leading-none">{vendor.businessName || 'Entity Registry Application'}</h4>
                                                    <span className="bg-blue-50 text-blue-600 text-[10px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
                                                        {vendor.primaryMarketId ? 'Market Locked' : 'Direct Request'}
                                                    </span>
                                                </div>
                                                <div className="space-y-1.5 pt-1">
                                                    <div className="flex items-center gap-2 text-xs text-slate-500 font-bold italic tracking-tight">
                                                        <Mail size={12} className="text-slate-400" /> {vendor.stakeholder?.user?.email}
                                                    </div>
                                                    <div className="flex items-center gap-4 text-[11px] text-slate-400 font-bold uppercase tracking-widest">
                                                        <span className="flex items-center gap-1.5"><Calendar size={12} /> Joined: {new Date(vendor.createdAt).toLocaleDateString()}</span>
                                                        <span className="flex items-center gap-1.5 text-indigo-500"><Building2 size={12} /> {vendor.primaryMarketId || 'Pending Allocation'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col justify-center sm:items-end gap-3 pt-4 sm:pt-0 border-t sm:border-none border-slate-50">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleApprove(vendor.stakeholder.user.id)}
                                                    disabled={processingId === vendor.stakeholder.user.id}
                                                    className="bg-indigo-600 hover:bg-black text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
                                                >
                                                    {processingId === vendor.stakeholder.user.id && processingAction === 'approve' ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                                                    Grant Access
                                                </button>
                                                <button
                                                    onClick={() => handleReject(vendor.stakeholder.user.id)}
                                                    disabled={processingId === vendor.stakeholder.user.id}
                                                    className="p-3 border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                                    title="Reject registration"
                                                >
                                                    {processingId === vendor.stakeholder.user.id && processingAction === 'reject'
                                                        ? <Loader2 size={16} className="animate-spin" />
                                                        : <Trash2 size={16} />}
                                                </button>
                                            </div>
                                            <button className="text-[10px] font-black text-slate-400 hover:text-indigo-600 uppercase tracking-widest flex items-center gap-1">
                                                View Documentation <ExternalLink size={10} />
                                            </button>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                <div className="space-y-6">
                    <Card className="p-6 bg-slate-900 border-none text-white overflow-hidden relative rounded-[32px]">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full -translate-x-[-20%] -translate-y-[20%] blur-3xl"></div>
                        <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                            <AlertCircle size={24} className="text-amber-400" /> Security Protocol
                        </h3>
                        <div className="space-y-4 relative z-10">
                            <p className="text-slate-400 text-xs leading-relaxed font-medium">
                                New vendors are restricted to <span className="text-white font-bold">GUEST STATUS</span> until manual verification.
                            </p>
                            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                                <ol className="space-y-3 text-[11px] font-bold text-slate-300">
                                    <li className="flex gap-3"><span className="text-white opacity-40 italic">01</span> Validate business credentials</li>
                                    <li className="flex gap-3"><span className="text-white opacity-40 italic">02</span> Confirm market stall or assignment</li>
                                    <li className="flex gap-3"><span className="text-white opacity-40 italic">03</span> Approve or reject the registration request</li>
                                </ol>
                            </div>
                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] pt-2">MMIS Compliance Engine v4.0</p>
                        </div>
                    </Card>

                    <div className="bg-white rounded-[32px] border border-slate-200 p-6 shadow-sm">
                        <h4 className="font-black text-slate-900 mb-6 uppercase text-[11px] tracking-widest">System Health</h4>
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-bold text-slate-500">Registry Latency</span>
                                    <span className="text-xs font-black text-emerald-600">Optimal</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 w-4/5"></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-bold text-slate-500">Node Sync</span>
                                    <span className="text-xs font-black text-indigo-600">98.2%</span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-indigo-500 w-[98%]"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
