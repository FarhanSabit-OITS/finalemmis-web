import React, { useState, useEffect } from 'react';
import { Shield, Key, Lock, CheckCircle, Fingerprint, RefreshCw, AlertTriangle, ArrowRight, UserCheck } from 'lucide-react';
import { ApiService } from '../../services/api';

interface AdminOnboardingProgressProps {
    token: string;
    onComplete: () => void;
    onCancel: () => void;
}

export const AdminOnboardingWizard: React.FC<AdminOnboardingProgressProps> = ({ token, onComplete, onCancel }) => {
    const [step, setStep] = useState<'password' | 'handshake' | 'success'>('password');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const [passwordData, setPasswordData] = useState({
        password: '',
        confirmPassword: ''
    });

    const [handshakeCode, setHandshakeCode] = useState('');

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordData.password !== passwordData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        setIsLoading(true);
        setError(null);
        
        try {
            // Ideally an endpoint that sets password and preserves provisional state
            // For now, let's simulate the flow
            setTimeout(() => {
                setStep('handshake');
                setIsLoading(false);
            }, 1500);
        } catch (err: any) {
            setError(err.message || "Failed to set password");
            setIsLoading(false);
        }
    };

    const handleHandshakeSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            // Real API call
            // await ApiService.auth.verifyHandshake(token, handshakeCode);
            setTimeout(() => {
                setStep('success');
                setIsLoading(false);
            }, 2000);
        } catch (err: any) {
            setError(err.message || "Invalid handshake code. Please contact Market Authority.");
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Aesthetics */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2" />

            <div className="w-full max-w-xl bg-white rounded-[32px] shadow-2xl overflow-hidden relative z-10 border border-white/10 flex flex-col min-h-[500px]">
                {/* Progress Bar */}
                <div className="h-1.5 w-full bg-slate-100 flex">
                    <div className={`h-full bg-indigo-600 transition-all duration-700 ${step === 'password' ? 'w-1/3' : step === 'handshake' ? 'w-2/3' : 'w-full'}`} />
                </div>

                {/* Step Content */}
                <div className="p-10 flex-1 flex flex-col justify-center">
                    {step === 'password' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                             <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                                   <Lock size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900">Secure Enrollment</h2>
                                    <p className="text-slate-500 font-medium">Initialize your administrative credentials.</p>
                                </div>
                             </div>

                             <form onSubmit={handlePasswordSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">New Password</label>
                                    <input 
                                        type="password"
                                        required
                                        value={passwordData.password}
                                        onChange={(e) => setPasswordData({...passwordData, password: e.target.value})}
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                        placeholder="Min. 8 characters"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Confirm Password</label>
                                    <input 
                                        type="password"
                                        required
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                                        placeholder="Repeat your password"
                                    />
                                </div>

                                {error && <p className="text-red-500 text-sm font-bold animate-pulse">{error}</p>}

                                <button 
                                    className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-lg transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-2 group mt-6"
                                    disabled={isLoading}
                                >
                                    {isLoading ? <RefreshCw className="animate-spin" /> : <>Next Step <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform"/></>}
                                </button>
                             </form>
                        </div>
                    )}

                    {step === 'handshake' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                             <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                                   <Fingerprint size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900">Physical Handshake</h2>
                                    <p className="text-slate-500 font-medium">Identity verification required for activation.</p>
                                </div>
                             </div>

                             <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100 mb-8 flex gap-3 text-amber-800 text-sm leading-relaxed">
                                <AlertTriangle className="flex-shrink-0 text-amber-600 mt-1" size={20} />
                                <p>
                                    You must be physically present at the <strong>Market Authority Office</strong> to receive your unique 6-digit handshake code. This verifies your physical identity against government records.
                                </p>
                             </div>

                             <form onSubmit={handleHandshakeSubmit} className="space-y-6">
                                <div className="flex justify-center gap-3">
                                   <input 
                                        type="text"
                                        required
                                        maxLength={6}
                                        value={handshakeCode}
                                        onChange={(e) => setHandshakeCode(e.target.value.replace(/\D/g, ''))}
                                        className="w-full text-center text-4xl font-black tracking-[0.5em] px-5 py-6 bg-slate-50 border-2 border-slate-200 rounded-[24px] outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all font-mono"
                                        placeholder="000000"
                                    />
                                </div>

                                {error && <p className="text-red-500 text-sm font-bold text-center">{error}</p>}

                                <button 
                                    className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-lg transition-all shadow-xl shadow-blue-200 flex items-center justify-center gap-2"
                                    disabled={isLoading}
                                >
                                    {isLoading ? <RefreshCw className="animate-spin" /> : <><Shield size={20}/> Finalize Activation</>}
                                </button>
                                
                                <button type="button" onClick={() => setStep('password')} className="w-full text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors">
                                    Go Back
                                </button>
                             </form>
                        </div>
                    )}

                    {step === 'success' && (
                        <div className="text-center animate-in zoom-in-95 duration-700">
                             <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-green-100">
                                <UserCheck size={48} />
                             </div>
                             <h2 className="text-3xl font-black text-slate-900">Access Granted!</h2>
                             <p className="text-slate-500 mt-3 text-lg">Your administrative account is now active. You have been granted full permissions within your market scope.</p>
                             
                             <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 mt-10 text-left">
                                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Next Steps</div>
                                <ul className="space-y-3 text-sm text-slate-700">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle size={16} className="text-green-500" /> Complete your profile details
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle size={16} className="text-green-500" /> Review pending vendor applications
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle size={16} className="text-green-500" /> Configure market operating hours
                                    </li>
                                </ul>
                             </div>

                             <button 
                                onClick={onComplete}
                                className="w-full py-5 bg-slate-900 hover:bg-black text-white rounded-2xl font-black text-lg transition-all shadow-2xl mt-8"
                             >
                                Enter Dashboard
                             </button>
                        </div>
                    )}
                </div>

                {/* Footer Disclaimer */}
                <div className="bg-slate-50 p-6 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Shield className="text-indigo-600" size={16} />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">SECURED BY MMIS GOV-GATEWAY</span>
                    </div>
                    <button onClick={onCancel} className="text-[10px] font-bold text-slate-400 hover:text-red-500 uppercase transition-colors">Cancel Enrollment</button>
                </div>
            </div>
        </div>
    );
};
