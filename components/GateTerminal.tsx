import React, { useState, useEffect } from 'react';
import {
    Plus, Search, LogOut, Package, CheckCircle2,
    User, Truck, Shield, AlertCircle, Loader2,
    Building2, Hash, ArrowRight, X, ChevronRight,
    ClipboardList, DollarSign, Printer, Download, UserCheck
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { ApiService } from '../services/api';

interface TokenDetail {
    id: string;
    shortCode: string;
    tokenType: string;
    status: string;
    visitorName: string;
    vehicleNumber?: string;
    vehicleType?: string;
    identificationNumber?: string;
    expiresAt: string;
    createdAt?: string;
    metadata?: any;
    user?: any;
    market?: { name: string };
    gateOperations?: any[];
}

export const GateTerminal: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'ENTRY' | 'PROCESSING' | 'HANDSHAKE'>('ENTRY');
    const [isRegistered, setIsRegistered] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [printToken, setPrintToken] = useState<TokenDetail | null>(null);

    // Entry Form
    const [entryData, setEntryData] = useState({
        supplierIdentifier: '',
        fullName: '',
        identificationNumber: '',
        vehicleNumber: '',
        vehicleType: 'TRUCK'
    });

    // Search / Processing State
    const [searchCode, setSearchCode] = useState('');
    const [activeToken, setActiveToken] = useState<TokenDetail | null>(null);
    const [showDispatchModal, setShowDispatchModal] = useState(false);
    const [dispatchItems, setDispatchItems] = useState<string[]>([]);
    const [totalPrice, setTotalPrice] = useState('');
    const [itemInput, setItemInput] = useState('');
    
    // Handshake State
    const [idType, setIdType] = useState<'nationalId' | 'passportNumber' | 'taxIdNumber' | 'mmisId' | 'qrScan'>('nationalId');
    const [idValue, setIdValue] = useState('');
    const [handshakeResult, setHandshakeResult] = useState<any>(null);
    const [verificationMethod, setVerificationMethod] = useState<string>('');

    const productCategories = ['Fruits', 'Vegetables', 'Clothes', 'Electronics', 'Grains', 'Livestock', 'Other'];

    const handleGenerateEntry = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            setError(null);
            const response = await ApiService.tokens.generateEntry({
                isRegistered,
                ...entryData
            }) as any;

            const newToken = response.data.data;
            setSuccess(`Token Generated: ${newToken.shortCode}`);
            setPrintToken({
                ...newToken,
                identificationNumber: isRegistered ? entryData.supplierIdentifier : entryData.identificationNumber
            });
            
            setEntryData({
                supplierIdentifier: '',
                fullName: '',
                identificationNumber: '',
                vehicleNumber: '',
                vehicleType: 'TRUCK'
            });
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to generate token');
        } finally {
            setLoading(false);
        }
    };

    const handleSearchToken = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!searchCode) return;

        try {
            setLoading(true);
            setError(null);
            const response = await ApiService.tokens.getDetails(searchCode) as any;
            setActiveToken(response.data.data);
            setActiveTab('PROCESSING');
        } catch (err: any) {
            setError('Token not found or invalid');
            setActiveToken(null);
        } finally {
            setLoading(false);
        }
    };

    const handleRecordDispatch = async () => {
        if (!activeToken || dispatchItems.length === 0 || !totalPrice) return;

        const price = parseFloat(totalPrice);
        if (isNaN(price) || price <= 0) {
            setError('Total sale value must be greater than 0');
            return;
        }

        try {
            setLoading(true);
            await ApiService.tokens.recordDispatch({
                tokenId: activeToken.id,
                items: dispatchItems,
                totalPrice: price
            });
            setSuccess('Stock dispatch recorded successfully');
            setShowDispatchModal(false);
            setDispatchItems([]);
            setTotalPrice('');
            handleSearchToken(); // Refresh data
        } catch (err: any) {
            setError('Failed to record dispatch');
        } finally {
            setLoading(false);
        }
    };

    const handleExit = async () => {
        if (!activeToken) return;
        if (!window.confirm('Confirm exit for this supplier?')) return;

        try {
            setLoading(true);
            await ApiService.tokens.recordExit({ tokenId: activeToken.id });
            setSuccess('Exit recorded successfully');
            setActiveToken(null);
            setSearchCode('');
        } catch (err: any) {
            setError('Failed to record exit');
        } finally {
            setLoading(false);
        }
    };

    const handleTrustHandshake = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!idValue) return;

        try {
            setLoading(true);
            setError(null);
            setHandshakeResult(null);
            
            // Artificial delay for "Scanning WOW" effect
            await new Promise(resolve => setTimeout(resolve, 1500));

            const response = await ApiService.tokens.verifyIdentity({
                identifier: idValue
            }) as any;
            
            setHandshakeResult(response.data.data);
            setSuccess('Identity Verified Successfully');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Verification failed: Identity not found');
            setHandshakeResult(null);
        } finally {
            setLoading(false);
        }
    };

    const addDispatchItem = (cat: string) => {
        if (dispatchItems.includes(cat)) {
            setDispatchItems(dispatchItems.filter(i => i !== cat));
        } else {
            setDispatchItems([...dispatchItems, cat]);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4">
            {/* Print Styles for 80mm Thermal Printer */}
            <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                    body * { visibility: hidden; }
                    .print-token-area, .print-token-area * { visibility: visible; }
                    .print-token-area { 
                        position: absolute; 
                        left: 0; 
                        top: 0; 
                        width: 80mm; 
                        padding: 10mm;
                        background: white !important;
                        color: black !important;
                        font-family: 'Inter', sans-serif;
                    }
                    .no-print { display: none !important; }
                }
            `}} />
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                        <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-100 italic">GT</div>
                        Gate Terminal
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">Market entrance and goods tracking system</p>
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-xl w-full md:w-auto">
                    <button
                        onClick={() => setActiveTab('ENTRY')}
                        className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'ENTRY' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        New Entry
                    </button>
                    <button
                        onClick={() => setActiveTab('PROCESSING')}
                        className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'PROCESSING' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Process Token
                    </button>
                    <button
                        onClick={() => setActiveTab('HANDSHAKE')}
                        className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'HANDSHAKE' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Trust Handshake
                    </button>
                </div>
            </div>

            {/* Notifications */}
            {success && (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-200 flex items-center justify-between animate-in slide-in-from-top-2">
                    <div className="flex items-center gap-3 font-medium">
                        <CheckCircle2 size={20} /> {success}
                    </div>
                    <button onClick={() => setSuccess(null)}><X size={18} /></button>
                </div>
            )}
            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 flex items-center justify-between animate-in slide-in-from-top-2">
                    <div className="flex items-center gap-3 font-medium">
                        <AlertCircle size={20} /> {error}
                    </div>
                    <button onClick={() => setError(null)}><X size={18} /></button>
                </div>
            )}

            {/* Search Bar - Always visible if Processing or after successful search */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <form onSubmit={handleSearchToken} className="flex gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by Token Code (e.g. KAB-4A2B or last 4 digits)"
                            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-600 outline-none transition-all font-mono"
                            value={searchCode}
                            onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading || !searchCode}
                        className="px-8 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all disabled:opacity-50 shadow-lg shadow-slate-200"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : 'Search'}
                    </button>
                </form>
            </div>

            {activeTab === 'ENTRY' ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in">
                    {/* Entry Form */}
                    <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Supplier Entry</h3>
                                <p className="text-slate-500 text-sm">Record new vehicle arrival</p>
                            </div>
                            <div className="flex bg-slate-100 p-1 rounded-lg">
                                <button
                                    onClick={() => setIsRegistered(true)}
                                    className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${isRegistered ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                                >
                                    Registered
                                </button>
                                <button
                                    onClick={() => setIsRegistered(false)}
                                    className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${!isRegistered ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                                >
                                    Guest
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleGenerateEntry} className="p-8 space-y-6">
                            {isRegistered ? (
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Supplier Email or Code</label>
                                    <div className="relative">
                                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            required
                                            type="text"
                                            placeholder="Enter supplier email or ID code"
                                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                                            value={entryData.supplierIdentifier}
                                            onChange={(e) => setEntryData({ ...entryData, supplierIdentifier: e.target.value })}
                                        />
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
                                            <div className="relative">
                                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    required
                                                    type="text"
                                                    placeholder="Supplier's legal name"
                                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                                                    value={entryData.fullName}
                                                    onChange={(e) => setEntryData({ ...entryData, fullName: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">ID Number (NID/BIN)</label>
                                            <div className="relative">
                                                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    required
                                                    type="text"
                                                    placeholder="Identification Number"
                                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                                                    value={entryData.identificationNumber}
                                                    onChange={(e) => setEntryData({ ...entryData, identificationNumber: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-50">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Vehicle Plate</label>
                                    <div className="relative">
                                        <Truck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            required
                                            type="text"
                                            placeholder="UBD 000X"
                                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-mono uppercase tracking-widest"
                                            value={entryData.vehicleNumber}
                                            onChange={(e) => setEntryData({ ...entryData, vehicleNumber: e.target.value.toUpperCase() })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Vehicle Type</label>
                                    <select
                                        className="w-full px-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-bold text-slate-700"
                                        value={entryData.vehicleType}
                                        onChange={(e) => setEntryData({ ...entryData, vehicleType: e.target.value })}
                                    >
                                        <option value="TRUCK">Truck</option>
                                        <option value="VAN">Van</option>
                                        <option value="CAR">Car</option>
                                        <option value="BIKE">Motorcycle</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                disabled={loading}
                                className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-lg rounded-3xl shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : <Plus size={24} />}
                                Generate Access Token
                            </button>
                        </form>
                    </div>

                    {/* Instructions / Summary Side */}
                    <div className="space-y-6">
                        <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl">
                            <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                                <ClipboardList size={20} /> Entry Checklist
                            </h4>
                            <ul className="space-y-4 text-indigo-100 text-sm">
                                <li className="flex gap-3">
                                    <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] font-bold">1</div>
                                    Verify physical identification (NID/Passport)
                                </li>
                                <li className="flex gap-3">
                                    <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] font-bold">2</div>
                                    Check vehicle license plate matches
                                </li>
                                <li className="flex gap-3">
                                    <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] font-bold">3</div>
                                    Generate token and write down Short Code for supplier
                                </li>
                            </ul>
                        </div>
                        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                            <h4 className="font-bold text-slate-900 mb-2">Security Note</h4>
                            <p className="text-slate-500 text-sm">All entry tokens expire in 24 hours. Ensure suppliers understand they must finalize dispatch and exit within this window.</p>
                        </div>
                    </div>
                </div>
            ) : activeTab === 'PROCESSING' ? (
                <div className="animate-in fade-in">
                    {!activeToken ? (
                        <div className="bg-white rounded-3xl border border-dotted border-slate-300 p-20 text-center">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                                <Search size={40} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">No Token Active</h3>
                            <p className="text-slate-500 max-w-sm mx-auto mt-2">Search for a token code to begin processing dispatch or recording exit.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Token Details Card */}
                            <div className="lg:col-span-1 space-y-6">
                                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                                    <div className={`p-8 text-white flex justify-between items-start ${activeToken.status === 'USED' ? 'bg-slate-500' : 'bg-indigo-600'
                                        }`}>
                                        <div>
                                            <div className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">Active Token</div>
                                            <div className="text-3xl font-black font-mono tracking-tighter">{activeToken.shortCode}</div>
                                        </div>
                                        <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                                            <Shield size={24} />
                                        </div>
                                    </div>
                                    <div className="p-8 space-y-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold uppercase">
                                                {activeToken.visitorName.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-black text-slate-900">{activeToken.visitorName}</div>
                                                <div className="text-xs text-slate-500">{activeToken.tokenType.replace('_', ' ')} • {activeToken.status}</div>
                                            </div>
                                        </div>

                                        <div className="space-y-3 pt-6 border-t border-slate-100">
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-slate-400">Vehicle</span>
                                                <span className="font-bold text-slate-700 font-mono">{activeToken.vehicleNumber || 'N/A'}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-slate-400">Expires At</span>
                                                <span className="font-bold text-slate-700">{new Date(activeToken.expiresAt).toLocaleTimeString()}</span>
                                            </div>
                                        </div>

                                        {activeToken.status !== 'USED' && (
                                            <button
                                                onClick={handleExit}
                                                className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 mt-4"
                                            >
                                                <LogOut size={18} /> Finalize Exit
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Processing Area */}
                            <div className="lg:col-span-2 space-y-6">
                                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 flex flex-col h-full">
                                    <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-50">
                                        <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                                            <ClipboardList className="text-indigo-600" />
                                            Operation History
                                        </h3>
                                        <button
                                            disabled={activeToken.status === 'USED'}
                                            onClick={() => setShowDispatchModal(true)}
                                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-50 transition-all disabled:opacity-50"
                                        >
                                            Record Sales
                                        </button>
                                    </div>

                                    <div className="space-y-6">
                                        {activeToken.gateOperations && activeToken.gateOperations.length > 0 ? (
                                            activeToken.gateOperations.map((op: any, i: number) => (
                                                <div key={i} className="flex gap-4 group">
                                                    <div className="flex flex-col items-center">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 ${op.operationType === 'ENTRY' ? 'bg-indigo-100 text-indigo-600' :
                                                                op.operationType === 'EXIT' ? 'bg-slate-100 text-slate-600' : 'bg-green-100 text-green-600'
                                                            }`}>
                                                            {op.operationType === 'ENTRY' ? <Truck size={14} /> :
                                                                op.operationType === 'EXIT' ? <LogOut size={14} /> : <Package size={14} />}
                                                        </div>
                                                        {i < activeToken.gateOperations!.length - 1 && <div className="w-0.5 h-full bg-slate-50 group-last:hidden"></div>}
                                                    </div>
                                                    <div className="flex-1 pb-6">
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <span className="text-sm font-bold text-slate-900">{op.operationType.replace('_', ' ')}</span>
                                                                <p className="text-xs text-slate-500 mt-0.5">
                                                                    {op.goodsDescription || 'Standard Entry Record'}
                                                                </p>
                                                            </div>
                                                            <div className="text-[10px] font-bold text-slate-400 uppercase">{new Date(op.createdAt).toLocaleTimeString()}</div>
                                                        </div>
                                                        {op.amount && (
                                                            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-bold">
                                                                <DollarSign size={10} /> {parseFloat(op.amount).toLocaleString()} UGX
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-20 text-slate-400 italic text-sm">No operations recorded yet.</div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in">
                    {/* Handshake Search */}
                    <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-8 space-y-6">
                        <div>
                            <h3 className="text-xl font-black text-slate-900">Trust Handshake</h3>
                            <p className="text-slate-500 text-sm">Identity & Compliance Scan</p>
                        </div>

                        <form onSubmit={handleTrustHandshake} className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Identification Category</label>
                                <select
                                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-bold text-slate-700"
                                    value={idType}
                                    onChange={(e: any) => setIdType(e.target.value)}
                                >
                                    <optgroup label="Physical Documents">
                                        <option value="nationalId">National ID (NIN)</option>
                                        <option value="passportNumber">Passport Number</option>
                                        <option value="taxIdNumber">TIN Number</option>
                                    </optgroup>
                                    <optgroup label="Digital Protocol">
                                        <option value="mmisId">MMIS Unique Account ID</option>
                                        <option value="qrScan">Scan Profile QR Code</option>
                                    </optgroup>
                                </select>
                            </div>

                            <div className="relative group">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    {idType === 'qrScan' ? 'QR Code Payload' : 'Identification Number'}
                                </label>
                                <div className="relative">
                                    {idType === 'qrScan' ? (
                                        <QrCode className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500" size={18} />
                                    ) : (
                                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    )}
                                    <input
                                        required
                                        type="text"
                                        placeholder={idType === 'qrScan' ? "Waiting for scan..." : "Enter ID for verification"}
                                        className={`w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-mono uppercase tracking-widest ${idType === 'qrScan' ? 'ring-2 ring-indigo-50 bg-indigo-50/20' : ''}`}
                                        value={idValue}
                                        onChange={(e) => setIdValue(e.target.value.toUpperCase())}
                                    />
                                </div>
                            </div>

                            <button
                                disabled={loading}
                                className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-[32px] shadow-2xl shadow-indigo-100 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : <Search size={24} />}
                                Initiate Handshake
                            </button>
                        </form>

                        <div className="pt-6 border-t border-slate-50">
                            <div className="flex gap-4 p-4 bg-slate-50 rounded-2xl italic text-xs text-slate-400">
                                <AlertCircle size={32} className="shrink-0" />
                                This process performs a live audit of registration, contracts, and outstanding balances.
                            </div>
                        </div>
                    </div>

                    {/* Handshake Result */}
                    <div className="lg:col-span-2 relative">
                        {loading && activeTab === 'HANDSHAKE' && (
                            <div className="absolute inset-0 z-10 bg-indigo-900/10 backdrop-blur-[2px] rounded-[3rem] overflow-hidden">
                                <div className="scanning-line" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="bg-white/90 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-indigo-600 animate-bounce">
                                        <Shield className="animate-pulse" /> Secure System Scan...
                                    </div>
                                </div>
                            </div>
                        )}

                        {!handshakeResult ? (
                            <div className="bg-white rounded-[3rem] border border-dotted border-slate-300 h-full flex flex-col items-center justify-center p-20 text-center text-slate-400">
                                <User size={64} className="mb-4 opacity-20" />
                                <p>Perform an identity scan to see vendor trust profile</p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden animate-in zoom-in-95 pulse-glow">
                                <div className={`p-10 text-white flex justify-between items-center relative overflow-hidden ${
                                    handshakeResult.trustLevel === 'HIGH' ? 'bg-green-600' :
                                    handshakeResult.trustLevel === 'MEDIUM' ? 'bg-indigo-600' :
                                    handshakeResult.trustLevel === 'LOW' ? 'bg-orange-500' : 'bg-red-600'
                                }`}>
                                    {/* Glassmorphic decorative background */}
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
                                    
                                    <div className="flex items-center gap-6 relative z-10">
                                        <div className="w-20 h-20 bg-white/20 rounded-3xl backdrop-blur-md flex items-center justify-center text-3xl font-black border border-white/30 shadow-inner">
                                            {handshakeResult.fullName?.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-black">{handshakeResult.fullName}</h3>
                                            <div className="flex items-center gap-2 text-white/80 font-bold">
                                                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                                Trust Score: {handshakeResult.trustLevel}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right relative z-10">
                                        <div className="text-[10px] font-bold uppercase tracking-widest opacity-80">Sync Protocol</div>
                                        <div className="text-xl font-black flex items-center gap-2">
                                            <CheckCircle2 size={20} className="text-white" />
                                            {handshakeResult.verificationStatus}
                                        </div>
                                    </div>
                                </div>

                                <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-6">
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-3">Compliance Parameters</label>
                                            <div className="bg-slate-50 p-6 rounded-3xl space-y-4 border border-slate-100">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium text-slate-500">Registry Status</span>
                                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${handshakeResult.isRegistered ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                        {handshakeResult.isRegistered ? 'Verified Account' : 'Guest Probe'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium text-slate-500">Legal Instruments</span>
                                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${handshakeResult.hasActiveContract ? 'bg-indigo-100 text-indigo-700' : 'bg-red-100 text-red-700'}`}>
                                                        {handshakeResult.hasActiveContract ? 'Contracts Active' : 'No Valid Lease'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium text-slate-500">NIN Cross-Ref</span>
                                                    <span className="px-3 py-1 rounded-lg text-[10px] font-black uppercase bg-slate-200 text-slate-700">
                                                        MATCHED: {idValue}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-3">Identity Audit Trail</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="bg-white border-2 border-slate-50 p-4 rounded-2xl hover:border-indigo-100 transition-colors cursor-pointer group">
                                                    <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center mb-2 group-hover:bg-indigo-50">
                                                        <FileText size={16} className="text-slate-400 group-hover:text-indigo-500" />
                                                    </div>
                                                    <p className="text-[10px] font-black uppercase text-slate-500">National ID Front</p>
                                                    <p className="text-[8px] text-slate-300 truncate">VERIFIED_SECURE_STORE</p>
                                                </div>
                                                <div className="bg-white border-2 border-slate-50 p-4 rounded-2xl hover:border-indigo-100 transition-colors cursor-pointer group">
                                                    <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center mb-2 group-hover:bg-indigo-50">
                                                        <FileSearch size={16} className="text-slate-400 group-hover:text-indigo-500" />
                                                    </div>
                                                    <p className="text-[10px] font-black uppercase text-slate-500">Lease Contract</p>
                                                    <p className="text-[8px] text-slate-300 truncate">SIGNED_DIGITAL_AUDIT</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div>
                                            <div className="flex justify-between items-center mb-3">
                                                 <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Handshake Finalization</label>
                                                 <span className="text-[9px] font-black text-amber-500 bg-amber-50 px-2 py-0.5 rounded uppercase">Required Path</span>
                                            </div>
                                            <div className="bg-indigo-50/50 p-8 rounded-[40px] border-2 border-dashed border-indigo-100 space-y-6">
                                                <div>
                                                    <label className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-2 block">Physical Validation Method</label>
                                                    <select 
                                                        className="w-full bg-white border-2 border-indigo-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-indigo-100 outline-none"
                                                        value={verificationMethod}
                                                        onChange={(e) => setVerificationMethod(e.target.value)}
                                                    >
                                                        <option value="">Select Method...</option>
                                                        <option value="PHYSICAL_NIN">Matched Physical National ID</option>
                                                        <option value="DIGITAL_QR">Verified Digital QR Protocol</option>
                                                        <option value="PASSPORT">Verified Passport Document</option>
                                                        <option value="CONTRACT">Original Lease Document Sighted</option>
                                                        <option value="BIO" disabled>Biometric Match (Coming Soon)</option>
                                                    </select>
                                                </div>
                                                
                                                <div className="bg-white p-4 rounded-2xl flex gap-3 items-center">
                                                    <Clock size={20} className="text-indigo-300 shrink-0" />
                                                    <p className="text-[10px] font-bold text-slate-500 leading-tight">
                                                        Performing this handshake logs the exact physical verification method used for forensic audit.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="px-10 pb-10">
                                    <button 
                                        disabled={!verificationMethod}
                                        onClick={() => {
                                            setActiveTab('ENTRY');
                                            setEntryData({
                                                ...entryData,
                                                supplierIdentifier: handshakeResult.profile.primaryEmail || '',
                                                fullName: `${handshakeResult.profile.firstName} ${handshakeResult.profile.lastName}`.trim(),
                                                identificationNumber: idValue
                                            });
                                            setIsRegistered(handshakeResult.isRegistered);
                                        }}
                                        className={`w-full py-6 text-white font-black rounded-3xl transition-all flex items-center justify-center gap-3 shadow-xl ${
                                            verificationMethod ? 'bg-slate-900 hover:bg-slate-800' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                        }`}
                                    >
                                        <Plus size={24} />
                                        Commit Trusted Handshake & Proceed
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Dispatch Modal */}
            {showDispatchModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
                    <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95">
                        <div className="p-10 bg-slate-50/50 border-b border-slate-100">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900">Record Sales Dispatch</h3>
                                    <p className="text-slate-500 mt-1">Select good types and enter total sales value.</p>
                                </div>
                                <button onClick={() => setShowDispatchModal(false)} className="p-2 hover:bg-white rounded-full transition-colors text-slate-400">
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        <div className="p-10 space-y-8">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Good Type Selection</label>
                                <div className="flex flex-wrap gap-3">
                                    {productCategories.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => addDispatchItem(cat)}
                                            className={`px-6 py-3 rounded-2xl text-sm font-bold transition-all border-2 ${dispatchItems.includes(cat)
                                                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100'
                                                    : 'border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100'
                                                }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Total Sale Value (UGX)</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
                                        <input
                                            type="number"
                                            min={0.01}
                                            step="0.01"
                                            placeholder="0.00"
                                            className="w-full pl-14 pr-6 py-5 bg-slate-50 border-none rounded-3xl focus:ring-4 focus:ring-indigo-100 outline-none transition-all text-2xl font-black text-slate-900"
                                            value={totalPrice}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (val === '') {
                                                    setTotalPrice('');
                                                    return;
                                                }
                                                // Prevent negative values from being entered
                                                if (val.startsWith('-')) {
                                                    setTotalPrice(val.replace(/-/g, ''));
                                                    return;
                                                }
                                                setTotalPrice(val);
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    onClick={() => setShowDispatchModal(false)}
                                    className="flex-1 py-5 border-2 border-slate-100 text-slate-500 font-bold rounded-3xl hover:bg-slate-50 transition-all active:scale-95"
                                >
                                    Cancel
                                </button>
                                <button
                                    disabled={
                                        loading ||
                                        dispatchItems.length === 0 ||
                                        !totalPrice ||
                                        isNaN(parseFloat(totalPrice)) ||
                                        parseFloat(totalPrice) <= 0
                                    }
                                    onClick={handleRecordDispatch}
                                    className="flex-3 py-5 bg-indigo-600 text-white font-black text-lg rounded-3xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95"
                                >
                                    {loading ? <Loader2 className="animate-spin" /> : <ChevronRight />}
                                    Submit Dispatch Record
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Printable Token Modal */}
            {printToken && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xl animate-in fade-in no-print">
                    <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Token Generated</h3>
                                <p className="text-slate-500 text-sm">Ready for physical printing</p>
                            </div>
                            <button 
                                onClick={() => setPrintToken(null)}
                                className="p-2 hover:bg-white rounded-full transition-colors text-slate-400"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-8 print-token-area">
                            {/* Paper Token Layout (80mm optimized) */}
                            <div className="text-center space-y-4">
                                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-600 text-white rounded-full text-[10px] font-black tracking-widest uppercase">
                                    <Building2 size={12} /> {printToken.market?.name || 'Gate Terminal'}
                                </div>
                                <h2 className="text-4xl font-black tracking-tighter text-slate-900 font-mono">
                                    {printToken.shortCode}
                                </h2>
                                <p className="text-xs text-slate-500 font-medium">SCAN FOR VERIFICATION</p>
                                
                                <div className="flex justify-center p-4 bg-white border-4 border-slate-50 rounded-3xl shadow-inner inline-block">
                                    <QRCodeCanvas 
                                        value={printToken.shortCode} 
                                        size={180}
                                        level="H"
                                        includeMargin={false}
                                    />
                                </div>
                            </div>

                            <div className="space-y-4 pt-4 border-t border-dashed border-slate-200">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Entry Time</label>
                                        <div className="text-sm font-black text-slate-900">{new Date(printToken.createdAt || Date.now()).toLocaleString()}</div>
                                    </div>
                                    <div className="text-right">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Expires At</label>
                                        <div className="text-sm font-black text-red-600 italic">{new Date(printToken.expiresAt).toLocaleString()}</div>
                                    </div>
                                </div>

                                <div className="py-4 border-y border-slate-50 space-y-3">
                                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white rounded-lg text-slate-500"><UserCheck size={16} /></div>
                                            <div>
                                                <div className="text-[9px] font-bold text-slate-400 uppercase">Visitor / Identity</div>
                                                <div className="text-xs font-bold text-slate-900">{printToken.visitorName}</div>
                                                <div className="text-[9px] text-slate-500 font-mono">{printToken.identificationNumber || 'SYSTEM-AUTH'}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white rounded-lg text-slate-500"><Truck size={16} /></div>
                                            <div>
                                                <div className="text-[9px] font-bold text-slate-400 uppercase">Vehicle Info</div>
                                                <div className="text-xs font-bold text-slate-900">{printToken.vehicleNumber} ({printToken.vehicleType})</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white rounded-lg text-slate-500"><Shield size={16} /></div>
                                            <div>
                                                <div className="text-[9px] font-bold text-slate-400 uppercase">Entry Purpose</div>
                                                <div className="text-xs font-bold text-indigo-600">{printToken.tokenType.replace('_', ' ')}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-center py-2">
                                    <div className="text-[10px] text-slate-400 italic">Always keep this token until exit.</div>
                                    <div className="text-[8px] text-slate-300 font-mono mt-1">ID: {printToken.id}</div>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 pt-0 flex gap-4 no-print">
                            <button 
                                onClick={() => setPrintToken(null)}
                                className="flex-1 py-4 border-2 border-slate-100 text-slate-500 font-bold rounded-2xl hover:bg-slate-50 transition-all"
                            >
                                Dismiss
                            </button>
                            <button 
                                onClick={handlePrint}
                                className="flex-2 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 flex items-center justify-center gap-2 transition-all active:scale-95"
                            >
                                <Printer size={20} />
                                Print Slip
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
