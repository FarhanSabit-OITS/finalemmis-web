import React, { useState, useEffect } from 'react';
import { X, Loader2, Save, User, Mail, Phone, Building2, MapPin, Briefcase, CheckCircle } from 'lucide-react';
import { ApiService } from '../services/api';

interface Market {
    id: string;
    name: string;
    uniqueCode?: string;
}

interface AddVendorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const AddVendorModal: React.FC<AddVendorModalProps> = ({
    isOpen,
    onClose,
    onSuccess
}) => {
    const [formData, setFormData] = useState({
        email: '',
        firstName: '',
        lastName: '',
        businessName: '',
        businessType: '',
        primaryMarketId: '',
        phone: '',
        vatRegistered: false,
        vatNumber: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [markets, setMarkets] = useState<Market[]>([]);
    const [marketsLoading, setMarketsLoading] = useState(true);
    const [renderError, setRenderError] = useState<string | null>(null);

    useEffect(() => {
        try {
            setRenderError(null);
        } catch (err: any) {
            setRenderError(err.message);
        }
    }, []);

    // Fetch markets when modal opens
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const fetchMarkets = async () => {
            try {
                setMarketsLoading(true);
                setError(null);
                const response = await ApiService.auth.getMarkets();
                console.log('📦 Markets response:', response);
                
                // Handle different response structures
                let marketsData = response.data;
                if (marketsData && typeof marketsData === 'object' && marketsData.data) {
                    marketsData = marketsData.data;
                }
                
                if (Array.isArray(marketsData)) {
                    setMarkets(marketsData);
                } else if (marketsData) {
                    console.warn('Markets data is not an array:', marketsData);
                    setMarkets([]);
                } else {
                    setMarkets([]);
                }
            } catch (err: any) {
                console.error('❌ Failed to fetch markets:', err);
                setError('Failed to load markets. Please try again.');
                setMarkets([]);
            } finally {
                setMarketsLoading(false);
            }
        };

        fetchMarkets();
    }, [isOpen]);

    // Reset form and states when modal closes
    useEffect(() => {
        if (!isOpen) {
            setFormData({
                email: '',
                firstName: '',
                lastName: '',
                businessName: '',
                businessType: '',
                primaryMarketId: '',
                phone: '',
                vatRegistered: false,
                vatNumber: ''
            });
            setError(null);
            setSuccess(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const target = e.target as any;
        const { name, type, value } = target;
        
        try {
            if (type === 'checkbox') {
                setFormData(prev => ({
                    ...prev,
                    [name]: target.checked
                }));
            } else {
                setFormData(prev => ({
                    ...prev,
                    [name]: value
                }));
            }
        } catch (err) {
            console.error('Error handling change:', err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validation
        if (!formData.primaryMarketId) {
            setError('Please select a market');
            return;
        }
        if (!formData.email || !formData.firstName || !formData.lastName || !formData.businessName) {
            setError('Please fill in all required fields');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            console.log('📤 Submitting vendor data:', formData);
            const response = await ApiService.superadmin.createVendor(formData);
            console.log('✅ Vendor created:', response);
            
            setSuccess(true);
            // Close after 3 seconds
            setTimeout(() => {
                onSuccess();
                onClose();
            }, 3000);
        } catch (err: any) {
            console.error('❌ Add vendor error:', err);
            const errorMsg = err.response?.data?.message || err.message || 'Failed to add vendor. Please try again.';
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">Add New Vendor</h3>
                        <p className="text-sm text-slate-500">Create a new vendor account and profile.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[70vh] overflow-y-auto">
                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-2">
                                <X size={16} />
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl flex items-center gap-3 animate-in fade-in duration-300">
                                <CheckCircle size={16} className="text-green-600" />
                                <div>
                                    <div className="font-bold">Vendor created successfully!</div>
                                    <div className="text-xs text-green-600 mt-1">
                                        A verification email has been sent to {formData.email}. The vendor must verify their email and set a password to activate their account.
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Personal Info */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <User size={14} /> Personal Information
                                </h4>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-600">First Name *</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        required
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                        placeholder="John"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-600">Last Name *</label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        required
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                        placeholder="Doe"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-600">Email Address *</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                            placeholder="vendor@example.com"
                                            value={formData.email}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-600">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                        <input
                                            type="tel"
                                            name="phone"
                                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                            placeholder="+256 ..."
                                            value={formData.phone}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Business Info */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <Building2 size={14} /> Business Information
                                </h4>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-600">Business Name *</label>
                                    <input
                                        type="text"
                                        name="businessName"
                                        required
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                        placeholder="Doe General Store"
                                        value={formData.businessName}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-600">Business Type</label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                        <select
                                            name="businessType"
                                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none"
                                            value={formData.businessType}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Type</option>
                                            <option value="RETAIL">Retail</option>
                                            <option value="WHOLESALE">Wholesale</option>
                                            <option value="SERVICE">Service</option>
                                            <option value="FOOD">Food & Beverage</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-600">Primary Market</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                        <select
                                            name="primaryMarketId"
                                            disabled={marketsLoading || loading}
                                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
                                            value={formData.primaryMarketId}
                                            onChange={handleChange}
                                        >
                                            <option value="">
                                                {marketsLoading ? 'Loading markets...' : 'Select Market'}
                                            </option>
                                            {markets.map(market => (
                                                <option key={market.id} value={market.id}>{market.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 pt-2">
                                    <label className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            name="vatRegistered"
                                            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                            checked={formData.vatRegistered}
                                            onChange={handleChange}
                                        />
                                        <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors">VAT Registered</span>
                                    </label>
                                </div>

                                {formData.vatRegistered && (
                                    <div className="space-y-1 animate-in slide-in-from-top-2 duration-200">
                                        <label className="text-xs font-bold text-slate-600">VAT Number</label>
                                        <input
                                            type="text"
                                            name="vatNumber"
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                            placeholder="VAT-XXXXX"
                                            value={formData.vatNumber}
                                            onChange={handleChange}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end items-center gap-3 p-6 bg-slate-50 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 px-8 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-blue-200 shadow-sm"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={18} />
                            ) : (
                                <Save size={18} />
                            )}
                            Save Vendor
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
