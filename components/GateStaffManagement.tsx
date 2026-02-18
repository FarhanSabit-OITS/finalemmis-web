import React, { useState, useEffect } from 'react';
import { Shield, UserPlus, Trash2, Mail, Phone, MapPin, Loader2, AlertCircle, CheckCircle2, Building2 } from 'lucide-react';
import { ApiService } from '../services/api';
import { UserRole } from '../types';

interface GateCounter {
    id: string;
    userId: string;
    name: string;
    email: string;
    phone: string;
    marketName: string;
    marketId: string;
    status: string;
}

export const GateStaffManagement: React.FC = () => {
    const [staff, setStaff] = useState<GateCounter[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [markets, setMarkets] = useState<any[]>([]);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        marketId: ''
    });

    const currentUser = JSON.parse(localStorage.getItem('mmis_user') || '{}');
    const isSuperAdmin = currentUser.role === UserRole.SUPER_ADMIN;

    useEffect(() => {
        fetchStaff();
        if (isSuperAdmin) {
            fetchMarkets();
        }
    }, []);

    const fetchStaff = async () => {
        try {
            setLoading(true);
            const response = await ApiService.staff.getGateCounters() as any;
            setStaff(response.data.data);
        } catch (err: any) {
            setError('Failed to fetch gate staff');
        } finally {
            setLoading(false);
        }
    };

    const fetchMarkets = async () => {
        try {
            // Assuming auth service has getMarkets or similar
            const response = await ApiService.auth.getMarkets() as any;
            setMarkets(response.data.data);
        } catch (err) {
            console.error('Failed to fetch markets');
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            setError(null);

            const payload = { ...formData };
            if (!isSuperAdmin) {
                delete (payload as any).marketId; // Backend will enforce from token
            }

            await ApiService.staff.createGateCounter(payload);
            setSuccess('Gate counter added successfully');
            setShowAddModal(false);
            setFormData({ name: '', email: '', phone: '', password: '', marketId: '' });
            fetchStaff();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create gate counter');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to remove this gate counter?')) return;
        try {
            await ApiService.staff.deleteGateCounter(id);
            setSuccess('Staff removed successfully');
            fetchStaff();
        } catch (err: any) {
            setError('Failed to remove staff');
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-20 space-y-4">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                <p className="text-slate-600 font-medium">Loading gate staff records...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <Shield className="text-blue-600" /> Gate Staff Management
                    </h2>
                    <p className="text-slate-500 text-sm">
                        {isSuperAdmin
                            ? 'Manage gate counters across all markets.'
                            : 'Manage the gate counter assigned to your market.'}
                    </p>
                </div>

                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-95"
                >
                    <UserPlus size={18} /> Add Gate Counter
                </button>
            </div>

            {success && (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-200 flex items-center gap-3">
                    <CheckCircle2 size={20} /> {success}
                </div>
            )}

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 flex items-center gap-3">
                    <AlertCircle size={20} /> {error}
                </div>
            )}

            {staff.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Shield className="text-slate-300" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">No Gate Staff Assigned</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mt-1">
                        There are currently no gate counters {isSuperAdmin ? 'in the system' : 'assigned to this market'}.
                    </p>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="mt-6 text-blue-600 font-bold hover:underline"
                    >
                        Add your first gate counter &rarr;
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {staff.map((s) => (
                        <div key={s.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 hover:border-blue-200 transition-colors group">
                            <div className="flex justify-between items-start">
                                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xl uppercase">
                                    {s.name.charAt(0)}
                                </div>
                                <button
                                    onClick={() => handleDelete(s.id)}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div>
                                <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{s.name}</h4>
                                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                                    <Mail size={14} /> {s.email}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                                    <Phone size={14} /> {s.phone}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                    <Building2 size={12} /> Assigned Market
                                </div>
                                <div className="flex items-center gap-2 text-slate-700">
                                    <span className="font-medium">{s.marketName}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
                        <div className="bg-slate-50 p-6 border-b border-slate-200">
                            <h3 className="text-xl font-bold text-slate-900">Add Gate Counter</h3>
                            <p className="text-slate-500 text-sm">Create credentials for market entry staff.</p>
                        </div>

                        <form onSubmit={handleCreate} className="p-6 space-y-4">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                                    <input
                                        required
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g. John Okello"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                </div>

                                {isSuperAdmin && (
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Market</label>
                                        <select
                                            required
                                            value={formData.marketId}
                                            onChange={(e) => setFormData({ ...formData, marketId: e.target.value })}
                                            className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                        >
                                            <option value="">Select a market</option>
                                            {markets.map(m => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                                        <input
                                            required
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            placeholder="staff@market.com"
                                            className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone</label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            placeholder="+256..."
                                            className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
                                    <input
                                        required
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        placeholder="Min 8 characters"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    disabled={submitting}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold flex items-center justify-center gap-2 disabled:bg-blue-300 shadow-lg shadow-blue-100"
                                >
                                    {submitting ? <Loader2 className="animate-spin" size={18} /> : null}
                                    Save Staff
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
