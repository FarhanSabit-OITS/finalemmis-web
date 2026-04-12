import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Shield, Download, Printer, Share2, Copy, Check } from 'lucide-react';

interface DigitalIdentityCardProps {
  id: string; // The MMIS ID
  name: string;
  role: string;
  marketName: string;
  avatarUrl?: string;
  qrValue: string; // The data for the QR code (usally the MMIS ID)
}

export const DigitalIdentityCard: React.FC<DigitalIdentityCardProps> = ({
  id,
  name,
  role,
  marketName,
  avatarUrl,
  qrValue
}) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-sm mx-auto bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-500">
      {/* Visual Header */}
      <div className="h-24 bg-gradient-to-br from-indigo-600 to-purple-700 p-6 flex justify-between items-start text-white relative overflow-hidden">
        {/* Abstract Background Patterns */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12 blur-xl"></div>
        
        <div className="z-10">
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1 bg-white/20 rounded-lg backdrop-blur-md">
                <Shield size={16} className="text-white" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">MMIS Digital ID</span>
          </div>
          <p className="text-[8px] opacity-70 font-bold uppercase tracking-widest">{marketName}</p>
        </div>
        
        <div className="z-10 text-right">
             <span className="text-[10px] font-black opacity-40">UGANDA MMIS PROTOCOL</span>
        </div>
      </div>

      <div className="px-8 pt-4 pb-8 flex flex-col items-center">
        {/* Identity QR Code */}
        <div className="relative group p-4 bg-white rounded-2xl shadow-inner border border-slate-100 mb-6 -mt-12 z-20 animate-float">
             <div className="p-2 bg-slate-50 rounded-xl relative overflow-hidden">
                 {/* Decorative background for QR */}
                 <div className="absolute inset-0 bg-indigo-50/10 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"></div>
                 <QRCodeCanvas 
                    value={qrValue} 
                    size={160}
                    level="H"
                    includeMargin={false}
                    imageSettings={{
                        src: "/mmis_logo_small.png", // Fallback if exists, or just empty
                        x: undefined,
                        y: undefined,
                        height: 24,
                        width: 24,
                        excavate: true,
                    }}
                 />
             </div>
             
             {/* ID Tag */}
             <button 
                onClick={handleCopy}
                className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-4 py-1.5 rounded-full text-[10px] font-black font-mono tracking-tighter flex items-center gap-2 shadow-lg hover:bg-indigo-600 transition-all active:scale-95"
             >
                {id}
                {copied ? <Check size={10} className="text-green-400" /> : <Copy size={10} className="text-slate-400" />}
             </button>
        </div>

        {/* User Info */}
        <div className="text-center space-y-1 mb-8">
            <h3 className="text-xl font-black text-slate-900 leading-tight">{name}</h3>
            <div className="flex items-center justify-center gap-2">
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-[9px] font-black uppercase tracking-wider border border-indigo-100 italic">
                    {role.replace('_', ' ')}
                </span>
                <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">{marketName}</span>
            </div>
        </div>

        {/* Security Meta */}
        <div className="w-full grid grid-cols-2 gap-4 mb-8">
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 relative overflow-hidden">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(34,197,94,0.8)]"></div>
                    <span className="text-[10px] font-black text-green-700 tracking-tighter">LIVE_PROTOCOL</span>
                </div>
                {/* Micro animation line */}
                <div className="absolute bottom-0 left-0 h-[1px] bg-green-500/30 w-full animate-pulse"></div>
            </div>
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Verification</p>
                <div className="flex items-center gap-1.5">
                    <Shield size={10} className="text-indigo-500" />
                    <span className="text-[10px] font-bold text-slate-700">MMIS_SIGHTED</span>
                </div>
            </div>
        </div>

        {/* Actions - No Print on actual card view usually, but good for UX */}
        <div className="flex gap-2 w-full no-print">
            <button 
                onClick={handlePrint}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all"
            >
                <Printer size={14} /> Print
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all">
                <Download size={14} /> Save
            </button>
            <button className="p-3 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl transition-all">
                <Share2 size={14} />
            </button>
        </div>
      </div>
      
      {/* Footer Branding */}
      <div className="bg-slate-50 px-8 py-3 flex justify-between items-center border-t border-slate-100">
          <div className="flex items-center gap-1.5 opacity-40">
              <div className="w-1.5 h-1.5 bg-slate-900 rounded-full"></div>
              <span className="text-[8px] font-black text-slate-900 uppercase tracking-widest italic">NEPTUNE SECURITY</span>
          </div>
          <span className="text-[8px] font-mono text-slate-300">CRC-32: {id.slice(-4)}</span>
      </div>
    </div>
  );
};
