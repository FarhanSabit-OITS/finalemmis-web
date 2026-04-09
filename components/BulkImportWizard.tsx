import React, { useState, useRef } from 'react';
import { 
    Upload, FileText, CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, 
    Users, Store, Building2, Download, Table, Trash2, Loader2, Search
} from 'lucide-react';
import { ApiService } from '../services/api';
import { read, utils } from 'xlsx';

type EntityType = 'USERS' | 'VENDORS' | 'FACILITIES';

interface ColumnMapping {
    [target: string]: string;
}

export const BulkImportWizard: React.FC = () => {
    const [step, setStep] = useState(1);
    const [entityType, setEntityType] = useState<EntityType | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [headers, setHeaders] = useState<string[]>([]);
    const [previewData, setPreviewData] = useState<any[]>([]);
    const [mapping, setMapping] = useState<ColumnMapping>({});
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<{ success: number; failed: number; errors: any[] } | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Schema definitions for mapping
    const schemas = {
        USERS: ['email', 'firstName', 'lastName', 'phone', 'roleName'],
        VENDORS: ['businessName', 'ownerName', 'email', 'phone', 'category', 'marketId', 'tinNumber'],
        FACILITIES: ['name', 'type', 'marketId', 'levelId', 'sectionId', 'rentAmount']
    };

    const handleFileLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;

        setFile(selectedFile);
        const reader = new FileReader();
        reader.onload = (evt) => {
            const data = evt.target?.result;
            const workbook = read(data, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const jsonData = utils.sheet_to_json(sheet) as any[];
            
            if (jsonData.length > 0) {
                const cols = Object.keys(jsonData[0]);
                setHeaders(cols);
                setPreviewData(jsonData.slice(0, 5));
                
                // Auto-map based on exact matches
                const initialMapping: ColumnMapping = {};
                const targetFields = schemas[entityType!];
                targetFields.forEach(field => {
                    const match = cols.find(c => c.toLowerCase().replace(/[\s_]/g, '') === field.toLowerCase());
                    if (match) initialMapping[field] = match;
                });
                setMapping(initialMapping);
            }
        };
        reader.readAsBinaryString(selectedFile);
        setStep(3);
    };

    const handleProcess = async () => {
        if (!file || !entityType) return;
        setLoading(true);
        try {
            let response;
            switch(entityType) {
                case 'USERS':
                    response = await ApiService.bulk.uploadUsers([], file, mapping);
                    break;
                case 'VENDORS':
                    response = await ApiService.bulk.uploadVendors([], file, mapping);
                    break;
                case 'FACILITIES':
                    response = await ApiService.bulk.uploadFacilities([], file, mapping);
                    break;
            }

            if (response?.data.success) {
                setResults({
                    success: response.data.summary.success,
                    failed: response.data.summary.failed,
                    errors: response.data.results.failed
                });
                setStep(4);
            }
        } catch (error) {
            console.error("Bulk process failed:", error);
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setStep(1);
        setEntityType(null);
        setFile(null);
        setHeaders([]);
        setMapping({});
        setResults(null);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                {/* Stepper Header */}
                <div className="bg-slate-50 border-b border-slate-200 p-6">
                    <div className="flex justify-between items-center max-w-2xl mx-auto">
                        {[
                            { n: 1, l: 'Entity' },
                            { n: 2, l: 'Upload' },
                            { n: 3, l: 'Map Fields' },
                            { n: 4, l: 'Result' }
                        ].map((s) => (
                            <div key={s.n} className="flex flex-col items-center gap-2">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                                    step === s.n ? 'bg-blue-600 text-white shadow-lg ring-4 ring-blue-100' : 
                                    step > s.n ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500'
                                }`}>
                                    {step > s.n ? <CheckCircle2 size={18} /> : s.n}
                                </div>
                                <span className={`text-xs font-bold uppercase tracking-wider ${step === s.n ? 'text-blue-600' : 'text-slate-400'}`}>
                                    {s.l}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-8 min-h-[400px]">
                    {/* Step 1: Select Entity Type */}
                    {step === 1 && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4">
                            {[
                                { id: 'USERS', icon: Users, label: 'Platform Users', color: 'bg-indigo-50 text-indigo-600' },
                                { id: 'VENDORS', icon: Store, label: 'Market Vendors', color: 'bg-emerald-50 text-emerald-600' },
                                { id: 'FACILITIES', icon: Building2, label: 'Market Facilities', color: 'bg-purple-50 text-purple-600' }
                            ].map((type) => (
                                <button
                                    key={type.id}
                                    onClick={() => { setEntityType(type.id as EntityType); setStep(2); }}
                                    className="p-8 border-2 border-slate-100 rounded-2xl hover:border-blue-500 hover:shadow-xl transition-all group text-left space-y-4"
                                >
                                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${type.color}`}>
                                        <type.icon size={32} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 text-lg">{type.label}</h3>
                                        <p className="text-slate-500 text-sm">Bulk ingest {type.id.toLowerCase()} with custom mapping.</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Step 2: Upload File */}
                    {step === 2 && (
                        <div className="max-w-xl mx-auto space-y-6 animate-in fade-in zoom-in-95">
                            <div className="text-center">
                                <h3 className="text-xl font-bold text-slate-900">Upload Data File</h3>
                                <p className="text-slate-500">Supported formats: .csv, .xlsx, .xls</p>
                            </div>
                            
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center hover:border-blue-500 hover:bg-blue-50/50 transition-all cursor-pointer group"
                            >
                                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                                    <Upload className="text-blue-600" size={32} />
                                </div>
                                <p className="font-bold text-slate-700">Click to select or drag and drop</p>
                                <p className="text-slate-400 text-sm mt-1">Maximum file size: 10MB</p>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    accept=".csv,.xlsx,.xls"
                                    onChange={handleFileLoad}
                                />
                            </div>

                            <button 
                                onClick={() => setStep(1)}
                                className="w-full py-3 text-slate-500 font-medium hover:bg-slate-50 rounded-xl flex items-center justify-center gap-2"
                            >
                                <ArrowLeft size={18} /> Back to selection
                            </button>
                        </div>
                    )}

                    {/* Step 3: Map Fields */}
                    {step === 3 && entityType && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">Field Mapping</h3>
                                    <p className="text-slate-500">Align your file columns with our system fields.</p>
                                </div>
                                <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-bold border border-blue-100 italic">
                                    {file?.name}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Mapping Configuration</h4>
                                    <div className="space-y-3">
                                        {entityType && (schemas[entityType as EntityType] || []).map((target) => (
                                            <div key={target} className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                                                <div className="flex-1">
                                                    <span className="text-sm font-bold text-slate-700 capitalize">{target.replace(/[A-Z]/g, ' $&')}</span>
                                                    {['email', 'businessName', 'name'].includes(target) && <span className="text-red-500 ml-1">*</span>}
                                                </div>
                                                <ArrowRight className="text-slate-300" size={16} />
                                                <div className="flex-1">
                                                    <select 
                                                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                                                        value={mapping[target] || ''}
                                                        onChange={(e) => setMapping({...mapping, [target]: e.target.value})}
                                                    >
                                                        <option value="">Select Column...</option>
                                                        {headers.map(h => <option key={h} value={h}>{h}</option>)}
                                                    </select>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Data Preview (First 5 Rows)</h4>
                                    <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                                        <table className="w-full text-xs">
                                            <thead className="bg-slate-50">
                                                <tr>
                                                    {headers.slice(0, 4).map(h => (
                                                        <th key={h} className="px-4 py-3 text-left font-bold text-slate-600 border-b border-slate-200">{h}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {previewData.map((row, i) => (
                                                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                                                        {headers.slice(0, 4).map(h => (
                                                            <td key={h} className="px-4 py-3 text-slate-500 border-b border-slate-100 truncate max-w-[120px]">{row[h]}</td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
                                        <AlertCircle className="text-amber-600 flex-shrink-0" size={20} />
                                        <p className="text-sm text-amber-800">
                                            Ensure all mandatory fields mapped correctly. Missing or invalid data will be reported in the next step.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-6 border-t border-slate-100">
                                <button onClick={() => setStep(2)} className="px-6 py-2 text-slate-500 font-bold hover:bg-slate-50 rounded-lg">Back</button>
                                <button 
                                    onClick={handleProcess}
                                    disabled={loading || !mapping['email'] && !mapping['businessName'] && !mapping['name']}
                                    className="px-10 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 flex items-center gap-2 disabled:opacity-50"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
                                    Process Ingestion
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Result */}
                    {step === 4 && results && (
                        <div className="max-w-3xl mx-auto space-y-8 animate-in zoom-in-95">
                            <div className="text-center space-y-2">
                                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 size={40} />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900">Ingestion Complete</h3>
                                <p className="text-slate-500">Mass import process finished with the following results.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 text-center">
                                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Successful Entries</span>
                                    <p className="text-4xl font-black text-emerald-700 mt-2">{results.success}</p>
                                </div>
                                <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6 text-center">
                                    <span className="text-xs font-bold text-rose-600 uppercase tracking-widest">Failed Entries</span>
                                    <p className="text-4xl font-black text-rose-700 mt-2">{results.failed}</p>
                                </div>
                            </div>

                            {results.errors.length > 0 && (
                                <div className="space-y-4">
                                    <h4 className="font-bold text-slate-700 flex items-center gap-2">
                                        <AlertCircle size={18} className="text-rose-500" /> Error Log
                                    </h4>
                                    <div className="bg-slate-50 rounded-xl border border-slate-200 max-h-60 overflow-y-auto">
                                        {results.errors.map((err, i) => (
                                            <div key={i} className="p-4 border-b border-slate-200 last:border-0 flex justify-between items-center text-sm">
                                                <span className="font-mono text-slate-600">{err.email || err.businessName || 'Row ' + i}</span>
                                                <span className="text-rose-600 font-medium italic">{err.error}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-center pt-6">
                                <button 
                                    onClick={reset}
                                    className="px-10 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
                                >
                                    Finish & Restart
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
