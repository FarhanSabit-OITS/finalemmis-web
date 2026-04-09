import React, { useState } from 'react';
import { Shield, Key, Lock, UserX, CheckCircle, AlertTriangle, RefreshCw, Send, Fingerprint } from 'lucide-react';

interface MASecurityPortalProps {
  marketId?: string;
}

export const MASecurityPortal: React.FC<MASecurityPortalProps> = ({ marketId }) => {
  const [activeView, setActiveView] = useState<'handshake' | 'emergency'>('handshake');
  const [handshakeCode, setHandshakeCode] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Mock Provisional Admins for this market
  const PROVISIONAL_ADMINS = [
    { id: 'p1', name: 'John Okello', email: 'j.okello@mmis.ug', status: 'PROVISIONAL', invitedAt: '2024-06-08' }
  ];

  const handleGenerateCode = () => {
    setIsGenerating(true);
    // Mimic API delay
    setTimeout(() => {
        setHandshakeCode(Math.floor(100000 + Math.random() * 900000).toString());
        setIsGenerating(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl overflow-hidden animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Shield size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold">Admin Security Portal</h3>
            <p className="text-slate-400 text-sm">Market Authority Verification Hub</p>
          </div>
        </div>
        <div className="flex gap-2 bg-white/5 p-1 rounded-xl">
           <button 
             onClick={() => setActiveView('handshake')}
             className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeView === 'handshake' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
           >
             Trust Handshake
           </button>
           <button 
             onClick={() => setActiveView('emergency')}
             className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeView === 'emergency' ? 'bg-red-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
           >
             Emergency Controls
           </button>
        </div>
      </div>

      <div className="p-8 flex-1 overflow-y-auto">
        {activeView === 'handshake' ? (
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="flex items-start gap-4 p-4 bg-blue-50 border border-blue-100 rounded-2xl">
               <Fingerprint className="text-blue-600 mt-1" size={32} />
               <div>
                 <h4 className="font-bold text-blue-900 text-lg">Identity Handshake Protocol</h4>
                 <p className="text-blue-800 text-sm opacity-80 leading-relaxed">
                   Before a digital account is activated, you must physically verify the personnel's NIN and Official Appointment Letter. Only then should you issue the activation code.
                 </p>
               </div>
            </div>

            <div className="space-y-4">
              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pending Verifications</h5>
              {PROVISIONAL_ADMINS.map(admin => (
                <div key={admin.id} className="p-6 border border-slate-200 rounded-3xl flex items-center justify-between hover:border-blue-300 transition-all bg-slate-50/50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 font-bold">
                       {admin.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">{admin.name}</div>
                      <div className="text-xs text-slate-500">{admin.email}</div>
                      <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-700 text-[10px] font-bold uppercase tracking-tighter">
                         {admin.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3">
                     {!handshakeCode ? (
                        <button 
                          onClick={handleGenerateCode}
                          disabled={isGenerating}
                          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-200 transition-all disabled:opacity-50"
                        >
                          {isGenerating ? <RefreshCw className="animate-spin" size={16}/> : <Key size={16} />}
                          Generate Activation Code
                        </button>
                     ) : (
                       <div className="flex flex-col items-center">
                          <div className="text-3xl font-black text-slate-900 tracking-[0.5em] font-mono bg-white px-6 py-2 border-2 border-dashed border-blue-600 rounded-2xl">
                             {handshakeCode}
                          </div>
                          <p className="text-[10px] text-blue-600 font-bold mt-2 flex items-center gap-1">
                             <Lock size={10}/> EXPIRES IN 2 HOURS
                          </p>
                          <button 
                             onClick={() => setHandshakeCode(null)}
                             className="text-xs text-slate-400 mt-2 hover:text-slate-600"
                          >
                             Revoke & Clear
                          </button>
                       </div>
                     )}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-slate-100 grid grid-cols-2 gap-6">
                <div className="p-4 rounded-2xl border border-slate-100 space-y-2">
                   <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                      <CheckCircle size={16} className="text-green-600"/> Handshake Required
                   </div>
                   <p className="text-xs text-slate-500 leading-relaxed">Admin enters this code on their login portal after standard email verification.</p>
                </div>
                <div className="p-4 rounded-2xl border border-slate-100 space-y-2">
                   <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                      <AlertTriangle size={16} className="text-amber-600"/> Physical Presence
                   </div>
                   <p className="text-xs text-slate-500 leading-relaxed">Never share this code digitally. It is meant for physical handover ONLY.</p>
                </div>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-8 py-10 text-center">
             <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto mb-6">
                <AlertTriangle size={40} />
             </div>
             <div>
                <h3 className="text-2xl font-black text-slate-900">Emergency Access Management</h3>
                <p className="text-slate-500 mt-2">Trigger immediate system locks in case of resignation, termination, or administrative security breach.</p>
             </div>

             <div className="grid gap-4">
                <button className="group relative w-full p-6 border-2 border-red-100 rounded-3xl hover:bg-red-50 hover:border-red-500 transition-all flex items-center justify-between text-left overflow-hidden">
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-red-500 opacity-0 group-hover:opacity-100 transition-all"/>
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-red-100 text-red-600 rounded-2xl">
                           <UserX size={32} />
                        </div>
                        <div>
                            <div className="text-lg font-bold text-slate-900">Instant Kill-Switch</div>
                            <p className="text-sm text-slate-500">Lock all associated Market Master sessions immediately.</p>
                        </div>
                    </div>
                    <Lock size={24} className="text-red-300 group-hover:text-red-500"/>
                </button>

                <button className="group relative w-full p-6 border-2 border-slate-100 rounded-3xl hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-between text-left overflow-hidden">
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-slate-500 opacity-0 group-hover:opacity-100 transition-all"/>
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-slate-100 text-slate-600 rounded-2xl">
                           <RefreshCw size={32} />
                        </div>
                        <div>
                            <div className="text-lg font-bold text-slate-900">Request Transfer / Deletion</div>
                            <p className="text-sm text-slate-500">Notify Super Admin of personnel change for permanent record cleanup.</p>
                        </div>
                    </div>
                    <Send size={24} className="text-slate-300 group-hover:text-slate-600"/>
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
