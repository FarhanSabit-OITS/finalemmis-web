import React, { useState, useEffect } from 'react';
import { ShieldAlert, CreditCard, XCircle, AlertTriangle } from 'lucide-react';
import { ApiService } from '../services/api';

/**
 * ComplianceGuardian
 * Intrusive compliance monitoring component.
 * Displays mandatory popups for delinquent vendors (30-92 days)
 * and full lockout UI for terminated/locked accounts (93+ days).
 */
const ComplianceGuardian: React.FC = () => {
    const [user, setUser] = useState<any>(null);
    const [showPopup, setShowPopup] = useState(false);
    const [isCritical, setIsCritical] = useState(false);

    useEffect(() => {
        const currentUser = ApiService.auth.getCurrentUser();
        if (currentUser) {
            setUser(currentUser);
            
            // Check delinquency stage
            // Note: In a real app, this should be fetched from the backend periodically
            if (currentUser.isDelinquent) {
                if (currentUser.delinquencyStage === 'FINAL' || currentUser.delinquencyStage === 'LOCKED') {
                    setIsCritical(true);
                    setShowPopup(true);
                } else if (currentUser.delinquencyStage === 'URGENT') {
                    setShowPopup(true);
                }
            }
        }
    }, []);

    // Intercept global clicks if critical? 
    // The user requested: "in each submit/generate or save action or button clicked"
    // We can simulate this by re-showing the popup if they try to interact with forms
    useEffect(() => {
        if (!user || user.role !== 'Vendor' || !user.isDelinquent) return;

        const handleGlobalClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const isSubmitAction = target.tagName === 'BUTTON' && 
                (target.innerText.toLowerCase().includes('save') || 
                 target.innerText.toLowerCase().includes('submit') || 
                 target.innerText.toLowerCase().includes('generate') ||
                 target.getAttribute('type') === 'submit');

            if (isSubmitAction && user.delinquencyStage === 'FINAL') {
                setShowPopup(true);
            }
        };

        window.addEventListener('click', handleGlobalClick);
        return () => window.removeEventListener('click', handleGlobalClick);
    }, [user]);

    if (!showPopup) return null;

    const isLocked = user?.delinquencyStage === 'LOCKED';

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-red-500/20 overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className={`p-6 ${isLocked ? 'bg-red-600' : 'bg-orange-500'} text-white flex items-center gap-3`}>
                    {isLocked ? <XCircle size={32} /> : <AlertTriangle size={32} />}
                    <div>
                        <h2 className="text-xl font-bold">{isLocked ? 'Account Terminated' : 'Compliance Alert'}</h2>
                        <p className="text-sm opacity-90">Outstanding Rent Dues Detected</p>
                    </div>
                </div>

                <div className="p-8 space-y-6">
                    <div className="flex items-center gap-4 p-4 bg-slate-100 dark:bg-slate-800 rounded-xl">
                        <div className="p-3 bg-white dark:bg-slate-700 rounded-lg shadow-sm">
                            <ShieldAlert className="text-red-500" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Delinquency Duration</p>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">{user?.daysOverdue || '30+'} Days Past Due</p>
                        </div>
                    </div>

                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {isLocked 
                            ? "Your contract has been terminated and your facility vacated due to non-payment (93+ days). Please clear your balance and contact the Market Master for re-instatement."
                            : "A critical rent delinquency has been detected on your account. According to market policy, you must acknowledge this notice to continue using the portal."
                        }
                    </p>

                    <div className="space-y-3">
                        <button 
                            onClick={() => window.location.href = '/payments/rent'}
                            className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg"
                        >
                            <CreditCard size={20} />
                            Pay Outstanding Dues Now
                        </button>
                        
                        {!isLocked && (
                            <button 
                                onClick={() => setShowPopup(false)}
                                className="w-full py-3 text-slate-500 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-white transition-colors"
                            >
                                I understand, let me proceed
                            </button>
                        )}
                    </div>
                </div>

                <div className="px-8 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 text-center">
                    <p className="text-xs text-slate-400">
                        Market Master ERP Compliance System • ID: {user?.id?.substring(0,8)}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ComplianceGuardian;
