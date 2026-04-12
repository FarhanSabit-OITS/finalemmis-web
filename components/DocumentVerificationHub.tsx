import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  Upload, 
  Hash, 
  FileText, 
  FileCheck2,
  AlertCircle
} from 'lucide-react';
import { ApiService } from '../services/api';

export const DocumentVerificationHub: React.FC = () => {
  const [hash, setHash] = useState('');
  const [payload, setPayload] = useState('');
  const [result, setResult] = useState<{ verified: boolean; message: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async () => {
    if (!hash || !payload) {
      setError('Both Digital Signature and Payload are required for verification.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      // We expect the user to paste the raw JSON payload from the document metadata
      const parsedPayload = JSON.parse(payload);
      const res = await ApiService.documents.verifySignature(hash, parsedPayload);
      
      setResult(res.data);
    } catch (err: any) {
      console.error('Verification Error:', err);
      setError(err.message?.includes('JSON') 
        ? 'Invalid Payload Format. Please provide valid JSON.' 
        : 'Verification handshake failed. Check the hash and payload.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex p-4 bg-indigo-50 text-indigo-600 rounded-3xl mb-2">
           <ShieldCheck size={40} />
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Forensic Validator</h1>
        <p className="text-slate-500 font-medium max-w-lg mx-auto">
          Verify the cryptographic integrity of any MarketMaster document using its unique digital signature.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
        {/* Input Form */}
        <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-xl space-y-6">
           <div className="space-y-4">
              <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                 <Hash size={14} /> Digital Signature (HMAC)
              </label>
              <input 
                value={hash}
                onChange={(e) => setHash(e.target.value)}
                placeholder="Paste the 64-character hash here..."
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-mono text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
              />
           </div>

           <div className="space-y-4">
              <label className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                 <FileText size={14} /> Document Payload (JSON)
              </label>
              <textarea 
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                placeholder='{"type": "INVOICE", "id": "123", ...}'
                rows={6}
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-mono text-sm focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
              />
           </div>

           <button 
             onClick={handleVerify}
             disabled={loading}
             className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
           >
             {loading ? (
               <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
             ) : (
               <>
                 <Search size={20} /> Run Forensic Validation
               </>
             )}
           </button>

           {error && (
             <div className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold animate-in zoom-in-95">
                <AlertCircle size={18} /> {error}
             </div>
           )}
        </div>

        {/* Status Panel */}
        <div className="flex flex-col">
           {result ? (
             <div className={`flex-1 rounded-[40px] p-10 text-center flex flex-col items-center justify-center space-y-6 animate-in slide-in-from-right-4 duration-500 ${result.verified ? 'bg-green-50/50 border-2 border-green-500/20' : 'bg-red-50/50 border-2 border-red-500/20'}`}>
                <div className={`p-6 rounded-full ${result.verified ? 'bg-green-500 text-white' : 'bg-red-500 text-white'} shadow-2xl`}>
                   {result.verified ? <FileCheck2 size={64} /> : <ShieldAlert size={64} />}
                </div>
                
                <div>
                   <h2 className={`text-3xl font-black tracking-tight ${result.verified ? 'text-green-700' : 'text-red-700'}`}>
                      {result.verified ? 'DOCUMENT AUTHENTIC' : 'TAMPERING DETECTED'}
                   </h2>
                   <p className="text-slate-500 font-medium mt-2 max-w-xs mx-auto">
                      {result.message}
                   </p>
                </div>

                <div className="w-full pt-8 border-t border-slate-200/50 space-y-4">
                   <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-400">
                      <span>Security Class</span>
                      <span className={result.verified ? 'text-green-600' : 'text-red-600'}>
                         {result.verified ? 'Level 4 Forensic' : 'BREACH DETECTED'}
                      </span>
                   </div>
                   <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-400">
                      <span>Encryption Protocol</span>
                      <span>HMAC-SHA256</span>
                   </div>
                </div>
             </div>
           ) : (
             <div className="flex-1 rounded-[40px] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-10 space-y-6">
                <div className="p-6 bg-slate-50 text-slate-200 rounded-full">
                   <Upload size={64} />
                </div>
                <div>
                   <h3 className="text-xl font-black text-slate-400">Awaiting Handshake</h3>
                   <p className="text-slate-400 text-sm max-w-xs mx-auto mt-2">
                      Please enter the document signature and data payload to perform verification.
                   </p>
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};
