import React, { useState } from 'react';
import {
  CheckCircle2, RefreshCw, Download, ShieldCheck, Truck, User
} from 'lucide-react';
import { VendorKYCForm } from './VendorKYCForm';

interface KYCModuleProps {
  stakeholderType?: 'VENDOR' | 'SUPPLIER' | 'MEMBER';
  stakeholderId?: string;
  kycStatus?: string;
}

export const KYCModule: React.FC<KYCModuleProps> = ({
  stakeholderType = 'VENDOR',
  stakeholderId,
  kycStatus: initialKycStatus,
}) => {
  const [step, setStep] = useState(1);

  const handleSubmitSuccess = () => {
    setStep(2);
    setTimeout(() => setStep(3), 600);
  };

  const handleDownloadCertificate = async () => {
    if (!stakeholderId) return;
    const res = await fetch(`/api/market/tokens/kyc-certificate/${stakeholderId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('mmis_token')}` }
    });
    if (res.ok) {
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `KYC-Certificate.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const RoleIcon = stakeholderType === 'SUPPLIER' ? Truck
                 : stakeholderType === 'MEMBER'   ? ShieldCheck
                 : User;
  const roleLabel = stakeholderType === 'SUPPLIER' ? 'Supplier'
                  : stakeholderType === 'MEMBER'   ? 'Member'
                  : 'Vendor';

  return (
    <div className="max-w-3xl mx-auto py-8 px-2">
      {/* Page Title */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 font-bold text-xs px-4 py-2 rounded-full mb-4 uppercase tracking-widest">
          <RoleIcon size={14} /> {roleLabel} · Identity Verification
        </div>
        <h2 className="text-2xl font-black text-slate-900">KYC Verification</h2>
        <p className="text-slate-500 text-sm mt-1">
          To ensure safety and compliance, all {roleLabel.toLowerCase()}s must submit their NID, TIN,
          BINN, and a live face photo.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-lg">
        {/* Step 1: Form */}
        {step === 1 && (
          <VendorKYCForm
            stakeholderType={stakeholderType}
            onSuccess={handleSubmitSuccess}
          />
        )}

        {/* Step 2: Processing */}
        {step === 2 && (
          <div className="py-14 flex flex-col items-center justify-center animate-in zoom-in-95">
            <RefreshCw className="animate-spin text-indigo-600 mb-4" size={48} />
            <h3 className="text-lg font-bold text-slate-900">Securing your data...</h3>
            <p className="text-slate-500 text-sm mt-1">Encrypting and storing your documents securely.</p>
          </div>
        )}

        {/* Step 3: Pending confirmation */}
        {step === 3 && (
          <div className="py-8 flex flex-col items-center justify-center animate-in zoom-in-95 text-center">
            <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-6 shadow-inner">
              <CheckCircle2 size={40} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">KYC Pending Approval</h3>
            <p className="text-slate-500 text-sm mb-6 max-w-sm mx-auto leading-relaxed">
              Your identity documents, business credentials, and biometric photo have been submitted.
              A Market Administrator will review your application within 24 hours.
            </p>

            {/* Progress tracker */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 w-full max-w-md mb-6">
              {[
                { label: 'Documents Submitted',      done: true  },
                { label: 'Biometric Captured',        done: true  },
                { label: 'Admin Verification',        done: false },
                { label: 'Certificate Issued',        done: false },
              ].map(({ label, done }, i) => (
                <div key={i} className="flex items-center gap-3 mb-3 last:mb-0">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    done ? 'bg-green-500' : 'bg-slate-200'
                  }`}>
                    {done
                      ? <CheckCircle2 size={14} className="text-white" />
                      : <div className="w-2 h-2 bg-slate-400 rounded-full" />}
                  </div>
                  <span className={`text-sm font-medium ${done ? 'text-green-800' : 'text-slate-400'}`}>
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Download certificate (only if already verified on load) */}
            {initialKycStatus === 'VERIFIED' && stakeholderId && (
              <button
                onClick={handleDownloadCertificate}
                className="mb-4 flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition shadow-md"
              >
                <Download size={16} /> Download KYC Certificate
              </button>
            )}

            <button
              onClick={() => setStep(1)}
              className="text-blue-600 font-bold hover:underline text-sm flex items-center gap-1"
            >
              <RefreshCw size={13} /> Resubmit or Update Documents
            </button>
          </div>
        )}
      </div>
    </div>
  );
};