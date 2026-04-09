import React, { useState, useEffect } from 'react';
import { 
    FileText, Search, Filter, CheckCircle, XCircle, Clock, AlertTriangle, 
    Download, Eye, Calendar, User, MoreVertical, RefreshCw, ChevronLeft, ChevronRight,
    CheckCircle2, XCircle as XCircleIcon, Info
} from 'lucide-react';
import { ApiService } from '../services/api';
import { format } from 'date-fns';

interface MarketDocument {
    id: string;
    fileName: string;
    fileUrl: string;
    documentType: string;
    verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
    uploadedAt: string;
    expiryDate: string | null;
    verificationNotes: string | null;
    stakeholder: {
        id: string;
        user?: { email: string; profile: { firstName: string; lastName: string } };
        vendor?: { businessName: string };
        supplier?: { businessName: string };
    };
}

export const DocumentExplorer: React.FC = () => {
    const [documents, setDocuments] = useState<MarketDocument[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState<string>('');
    const [filterStatus, setFilterStatus] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDoc, setSelectedDoc] = useState<MarketDocument | null>(null);
    const [verificationNote, setVerificationNote] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [showVerificationModal, setShowVerificationModal] = useState(false);

    const currentUser = ApiService.auth.getCurrentUser();

    useEffect(() => {
        fetchDocuments();
    }, [filterType, filterStatus]);

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const filters: any = {};
            if (filterType) filters.type = filterType;
            if (filterStatus) filters.status = filterStatus;
            
            const response = await ApiService.documents.getAll(filters);
            if (response.data.success) {
                setDocuments(response.data.data);
            }
        } catch (error) {
            console.error("Error fetching docs:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (status: 'VERIFIED' | 'REJECTED') => {
        if (!selectedDoc || !currentUser) return;
        
        try {
            const response = await ApiService.documents.verify(selectedDoc.id, {
                status,
                notes: verificationNote,
                verifiedById: currentUser.id,
                expiryDate: expiryDate || undefined
            });

            if (response.data.success) {
                fetchDocuments();
                setShowVerificationModal(false);
                setSelectedDoc(null);
                setVerificationNote('');
            }
        } catch (error) {
            console.error("Verification failed:", error);
        }
    };

    const filteredDocs = documents.filter(doc => 
        doc.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.stakeholder.vendor?.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.stakeholder.user?.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusStyle = (status: string) => {
        switch(status) {
            case 'VERIFIED': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            case 'REJECTED': return 'bg-rose-50 text-rose-700 border-rose-100';
            default: return 'bg-amber-50 text-amber-700 border-amber-100';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">System Document Explorer</h2>
                    <p className="text-slate-500 text-sm">Centralized management of compliance, financial, and legal documents.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={fetchDocuments} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50">
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search documents..."
                            className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64 shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Quick Stats / Compliance Bar */}
            <div className="bg-slate-900 rounded-2xl p-6 text-white grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-1">
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Managed</p>
                    <p className="text-3xl font-black">{documents.length}</p>
                </div>
                <div className="space-y-1 border-l border-slate-700 pl-6">
                    <p className="text-amber-400 text-xs font-bold uppercase tracking-widest">Pending Review</p>
                    <p className="text-3xl font-black">{documents.filter(d => d.verificationStatus === 'PENDING').length}</p>
                </div>
                <div className="space-y-1 border-l border-slate-700 pl-6">
                    <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest">Expiring Soon (30d)</p>
                    <p className="text-3xl font-black">{documents.filter(d => d.expiryDate && new Date(d.expiryDate) < new Date(Date.now() + 30*24*60*60*1000)).length}</p>
                </div>
                <div className="flex items-center justify-end">
                    <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2">
                        <Download size={18} /> Download Compliance Report
                    </button>
                </div>
            </div>

            {/* Main Table Area */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-slate-50/50 p-4 border-b border-slate-200 flex items-center gap-4">
                    <div className="flex-1 flex gap-2">
                        <select 
                            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 outline-none"
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                        >
                            <option value="">All Document Types</option>
                            <option value="ID_PROOF">ID Identity Proof</option>
                            <option value="TRADE_LICENSE">Trade License</option>
                            <option value="INVOICE">Invoices</option>
                            <option value="RECEIPT">Receipts</option>
                            <option value="SHOP_CONTRACT">Shop Contracts</option>
                            <option value="SYSTEM_REPORT">System Reports</option>
                        </select>
                        <select 
                            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 outline-none"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="">Any Status</option>
                            <option value="PENDING">Pending Review</option>
                            <option value="VERIFIED">Verified Only</option>
                            <option value="REJECTED">Rejected Only</option>
                        </select>
                    </div>
                    <div className="text-xs font-medium text-slate-400">
                        Showing {filteredDocs.length} items
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-white">
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Document Name</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Stakeholder</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Type</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Status</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Uploaded</th>
                                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={6} className="px-6 py-4"><div className="h-10 bg-slate-50 rounded-lg w-full"></div></td>
                                    </tr>
                                ))
                            ) : filteredDocs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                                                <FileText size={32} />
                                            </div>
                                            <p className="text-slate-500 font-bold">No documents found matching your criteria.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredDocs.map((doc) => (
                                <tr key={doc.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
                                                <FileText size={20} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{doc.fileName}</p>
                                                {doc.expiryDate && (
                                                    <p className={`text-[10px] font-bold uppercase flex items-center gap-1 mt-0.5 ${
                                                        new Date(doc.expiryDate) < new Date() ? 'text-rose-500' : 'text-slate-400'
                                                    }`}>
                                                        <Calendar size={10} /> Exp: {format(new Date(doc.expiryDate), 'MMM dd, yyyy')}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-slate-700">
                                                {doc.stakeholder.vendor?.businessName || doc.stakeholder.supplier?.businessName || 'Platform User'}
                                            </span>
                                            <span className="text-[11px] text-slate-400">{doc.stakeholder.user?.email}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter bg-slate-100 px-2 py-1 rounded">
                                            {doc.documentType.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full border ${getStatusStyle(doc.verificationStatus)}`}>
                                            {doc.verificationStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-xs text-slate-500">{format(new Date(doc.uploadedAt), 'MMM dd, HH:mm')}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <a 
                                                href={doc.fileUrl} 
                                                target="_blank" 
                                                rel="noreferrer"
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                                                title="View Document"
                                            >
                                                <Eye size={18} />
                                            </a>
                                            <button 
                                                onClick={() => { setSelectedDoc(doc); setShowVerificationModal(true); }}
                                                className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                                                title="Review Compliance"
                                            >
                                                <CheckCircle size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Verification Modal */}
            {showVerificationModal && selectedDoc && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="bg-slate-50 px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Document Compliance Review</h3>
                                <p className="text-slate-500 text-sm italic">{selectedDoc.fileName}</p>
                            </div>
                            <button onClick={() => setShowVerificationModal(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                                <XCircleIcon size={24} className="text-slate-400" />
                            </button>
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex gap-4">
                                <div className="p-3 bg-blue-100 text-blue-600 rounded-xl h-fit">
                                    <Info size={24} />
                                </div>
                                <div className="space-y-1">
                                    <p className="font-bold text-blue-900">Reviewing {selectedDoc.documentType.replace('_', ' ')}</p>
                                    <p className="text-sm text-blue-700 leading-relaxed">
                                        Please verify the document authenticity and enter an expiration date if applicable (e.g., Trade Licenses or Contracts).
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">Set Expiry Date</label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input 
                                            type="date" 
                                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={expiryDate}
                                            onChange={(e) => setExpiryDate(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="flex items-end">
                                    <a 
                                        href={selectedDoc.fileUrl} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="w-full py-3 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
                                    >
                                        <Eye size={18} /> View Original Document
                                    </a>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">Verification Notes</label>
                                <textarea 
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none h-24"
                                    placeholder="Add internal notes about this verification (optional)..."
                                    value={verificationNote}
                                    onChange={(e) => setVerificationNote(e.target.value)}
                                ></textarea>
                            </div>

                            <div className="pt-4 grid grid-cols-2 gap-4">
                                <button 
                                    onClick={() => handleVerify('REJECTED')}
                                    className="py-4 border-2 border-rose-100 text-rose-600 font-black rounded-2xl hover:bg-rose-50 transition-colors flex items-center justify-center gap-2"
                                >
                                    <XCircle size={20} /> Reject Document
                                </button>
                                <button 
                                    onClick={() => handleVerify('VERIFIED')}
                                    className="py-4 bg-emerald-600 text-white font-black rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
                                >
                                    <CheckCircle2 size={20} /> Verify & Approve
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
