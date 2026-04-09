import React, { useState, useEffect, useCallback } from 'react';
import {
  Upload, FileText, CheckCircle2, AlertCircle, X, ShieldCheck,
  Loader2, CreditCard, Building2, Hash, FileCheck, Clock,
  ChevronRight, RefreshCw, Camera, User, Truck
} from 'lucide-react';
import { BiometricCapture } from './BiometricCapture';

interface UnifiedKYCFormProps {
  stakeholderType?: 'VENDOR' | 'SUPPLIER' | 'MEMBER';
  onSuccess?: () => void;
  onFilesChange?: (files: Record<string, File | null>, isValid: boolean) => void;
}

interface KycField {
  key:       string;
  label:     string;
  placeholder: string;
  icon:      React.ReactNode;
  docType:   string;
  docLabel:  string;
  required:  boolean;
  roles:     string[];
}

const KYC_FIELDS: KycField[] = [
  {
    key: 'nid',
    label: 'National ID Number (NID)',
    placeholder: 'e.g. CM92000123456ABCD',
    icon: <CreditCard size={16} />,
    docType:  'ID_PROOF',
    docLabel: 'National ID / Passport Scan',
    required: true,
    roles:    ['VENDOR', 'SUPPLIER', 'MEMBER'],
  },
  {
    key: 'tin',
    label: 'Tax Identification Number (TIN)',
    placeholder: 'e.g. 1003456789',
    icon: <Hash size={16} />,
    docType:  'TAX_REGISTRATION',
    docLabel: 'URA Tax Certificate',
    required: true,
    roles:    ['VENDOR', 'SUPPLIER', 'MEMBER'],
  },
  {
    key: 'binn',
    label: 'Business ID Number (BINN)',
    placeholder: 'e.g. 80000123456',
    icon: <Building2 size={16} />,
    docType:  'BUSINESS_LICENSE',
    docLabel: 'Business Registration / Trading License',
    required: false,
    roles:    ['VENDOR', 'SUPPLIER', 'MEMBER'],
  },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const VALID_TYPES   = ['image/jpeg', 'image/png', 'application/pdf'];

export const VendorKYCForm: React.FC<UnifiedKYCFormProps> = ({
  stakeholderType = 'VENDOR',
  onSuccess,
  onFilesChange,
}) => {
  const [idNumbers, setIdNumbers] = useState<Record<string, string>>({ nid: '', tin: '', binn: '' });
  const [files, setFiles]         = useState<Record<string, File | null>>({ nid: null, tin: null, binn: null });
  const [errors, setErrors]       = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Biometric state
  const [biometricImage, setBiometricImage]   = useState<string | undefined>(undefined);
  const [biometricBlob,  setBiometricBlob]    = useState<Blob | null>(null);
  const [biometricCaptured, setBiometricCaptured] = useState(false);

  // Live KYC status
  const [kycStatus, setKycStatus]     = useState<'checking' | 'not_submitted' | 'pending' | 'verified' | 'rejected'>('checking');
  const [existingKyc, setExistingKyc]  = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/documents/kyc/status', {
          headers: { Authorization: `Bearer ${localStorage.getItem('mmis_token')}` }
        });
        if (res.ok) {
          const data = await res.json();
          const raw = (data.data?.kycStatus || 'NOT_SUBMITTED').toLowerCase();
          setKycStatus(raw === 'not_submitted' ? 'not_submitted' : raw as any);
          setExistingKyc(data.data);
        } else {
          setKycStatus('not_submitted');
        }
      } catch {
        setKycStatus('not_submitted');
      }
    })();
  }, []);

  useEffect(() => {
    if (onFilesChange) {
      const isValid = !!files.nid && !!files.tin && biometricCaptured && !Object.values(errors).some(Boolean);
      onFilesChange(files, isValid);
    }
  }, [files, errors, biometricCaptured, onFilesChange]);

  const validateFile = useCallback((file: File): string | null => {
    if (!VALID_TYPES.includes(file.type)) return 'Invalid type. Upload JPG, PNG, or PDF.';
    if (file.size > MAX_FILE_SIZE)         return 'File exceeds 5MB limit.';
    return null;
  }, []);

  const handleFileChange = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateFile(file);
    if (err) {
      setErrors(p => ({ ...p, [key]: err }));
      setFiles(p  => ({ ...p, [key]: null }));
    } else {
      setErrors(p => { const n = { ...p }; delete n[key]; return n; });
      setFiles(p  => ({ ...p, [key]: file }));
    }
  };

  const removeFile = (key: string) => {
    setFiles(p  => ({ ...p, [key]: null }));
    setErrors(p => { const n = { ...p }; delete n[key]; return n; });
  };

  const handleIdChange = (key: string, value: string) => {
    setIdNumbers(p => ({ ...p, [key]: value }));
    if (errors[`${key}_text`]) {
      setErrors(p => { const n = { ...p }; delete n[`${key}_text`]; return n; });
    }
  };

  const handleBiometricCapture = (dataUrl: string, blob: Blob) => {
    setBiometricImage(dataUrl);
    setBiometricBlob(blob);
    setBiometricCaptured(true);
    setErrors(p => { const n = { ...p }; delete n.biometric; return n; });
  };

  const handleBiometricClear = () => {
    setBiometricImage(undefined);
    setBiometricBlob(null);
    setBiometricCaptured(false);
  };

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};
    if (!idNumbers.nid.trim())  newErrors.nid_text  = 'NID number is required';
    if (!idNumbers.tin.trim())  newErrors.tin_text  = 'TIN number is required';
    if (!files.nid)             newErrors.nid       = 'NID document scan is required';
    if (!files.tin)             newErrors.tin       = 'Tax certificate is required';
    if (!biometricCaptured)     newErrors.biometric = 'Live face capture is required for verification';
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setIsSubmitting(true);
    try {
      const documentRefs = KYC_FIELDS
        .filter(f => files[f.key])
        .map(f => ({
          type:     f.docType,
          fileName: files[f.key]!.name,
          fileUrl:  URL.createObjectURL(files[f.key]!),
          fileSize: files[f.key]!.size,
          mimeType: files[f.key]!.type,
        }));

      // Include biometric photo
      if (biometricBlob) {
        documentRefs.push({
          type:     'ID_PROOF',
          fileName: 'biometric_selfie.jpg',
          fileUrl:  biometricImage || '',
          fileSize: biometricBlob.size,
          mimeType: 'image/jpeg',
        });
      }

      const payload = {
        nidNumber:       idNumbers.nid,
        tinNumber:       idNumbers.tin,
        binnNumber:      idNumbers.binn || undefined,
        stakeholderType,
        hasBiometric:    biometricCaptured,
        documentRefs,
      };

      const res = await fetch('/api/documents/kyc/submit', {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('mmis_token')}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setKycStatus('pending');
        if (onSuccess) onSuccess();
      } else {
        const err = await res.json();
        setErrors({ submit: err.message || 'Submission failed. Please try again.' });
      }
    } catch {
      setErrors({ submit: 'Network error. Please check your connection.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeFields = KYC_FIELDS.filter(f => f.roles.includes(stakeholderType));

  // ── Status screens ────────────────────────────────────────────────────────
  if (kycStatus === 'checking') {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (kycStatus === 'verified') {
    return (
      <div className="py-10 flex flex-col items-center text-center animate-in fade-in">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-5">
          <FileCheck size={40} className="text-green-600" />
        </div>
        <h3 className="text-xl font-black text-slate-900 mb-2">Identity Verified ✅</h3>
        <p className="text-slate-500 text-sm max-w-sm">
          Your NID, TIN, business documents, and biometric data have been verified by a Market Administrator.
        </p>
        <div className="grid grid-cols-4 gap-2 mt-5 w-full max-w-xs">
          {['NID', 'TIN', 'BINN', 'Face'].map(l => (
            <div key={l} className="bg-green-50 border border-green-200 rounded-xl p-2 text-center">
              <CheckCircle2 size={16} className="text-green-600 mx-auto mb-1" />
              <span className="text-xs font-bold text-green-800">{l}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kycStatus === 'pending') {
    return (
      <div className="py-10 flex flex-col items-center text-center animate-in fade-in">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mb-5">
          <Clock size={40} className="text-amber-600" />
        </div>
        <h3 className="text-xl font-black text-slate-900 mb-2">KYC Under Review</h3>
        <p className="text-slate-500 text-sm max-w-sm mb-5">
          Your documents and biometric capture have been submitted. Review within 24 hours.
        </p>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 w-full max-w-xs">
          <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            <span>Status</span>
            <span className="text-amber-600">Under Review</span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div className="bg-amber-500 h-full w-1/2 animate-pulse" />
          </div>
        </div>
        <button
          onClick={() => setKycStatus('not_submitted')}
          className="mt-5 text-blue-600 text-sm font-medium hover:underline flex items-center gap-1"
        >
          <RefreshCw size={12} /> Resubmit with changes
        </button>
      </div>
    );
  }

  if (kycStatus === 'rejected') {
    return (
      <div className="py-8 flex flex-col items-center text-center animate-in fade-in">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-5">
          <AlertCircle size={40} className="text-red-600" />
        </div>
        <h3 className="text-xl font-black text-red-700 mb-2">KYC Rejected</h3>
        {existingKyc?.latestSubmission?.rejectionReason && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5 max-w-sm text-left">
            <p className="text-xs font-bold text-red-700 uppercase mb-1">Reason:</p>
            <p className="text-sm text-red-600">{existingKyc.latestSubmission.rejectionReason}</p>
          </div>
        )}
        <button
          onClick={() => setKycStatus('not_submitted')}
          className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl flex items-center gap-2 hover:bg-slate-800 transition"
        >
          <RefreshCw size={16} /> Resubmit Documents
        </button>
      </div>
    );
  }

  // ── Main form ─────────────────────────────────────────────────────────────
  const roleLabel = stakeholderType === 'SUPPLIER' ? 'Supplier' : stakeholderType === 'MEMBER' ? 'Member' : 'Vendor';
  const RoleIcon  = stakeholderType === 'SUPPLIER' ? Truck : stakeholderType === 'MEMBER' ? Building2 : User;

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Info Banner */}
      {!onFilesChange && (
        <div className="flex gap-3 bg-blue-50 border border-blue-100 rounded-xl p-4">
          <ShieldCheck className="text-blue-600 shrink-0 mt-0.5" size={22} />
          <div>
            <h4 className="font-bold text-blue-900 text-sm">
              {roleLabel} Identity Verification Required
            </h4>
            <p className="text-xs text-blue-700 mt-1">
              Per Market Authority regulations, all {roleLabel.toLowerCase()}s must submit their NID, TIN,
              and a live biometric photo before operating within the market.
            </p>
          </div>
        </div>
      )}

      {/* Step indicator */}
      <div className="flex gap-2">
        {['ID Documents', 'Face Capture', 'Submit'].map((step, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div className={`w-full h-1.5 rounded-full transition-all ${
              i === 0 ? 'bg-indigo-600' :
              i === 1 ? (biometricCaptured ? 'bg-indigo-600' : 'bg-slate-200') :
              'bg-slate-200'
            }`} />
            <span className="text-xs text-slate-500 font-medium">{step}</span>
          </div>
        ))}
      </div>

      {/* ID Document Fields */}
      {activeFields.map(field => (
        <div key={field.key} className="border border-slate-200 rounded-2xl overflow-hidden">
          <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2">
            <span className="text-slate-500">{field.icon}</span>
            <span className="font-bold text-slate-800 text-sm">{field.label}</span>
            {field.required
              ? <span className="ml-auto text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">Required</span>
              : <span className="ml-auto text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">Optional</span>
            }
          </div>
          <div className="p-5 space-y-4">
            {/* Number input */}
            <div>
              <input
                type="text"
                value={idNumbers[field.key]}
                onChange={e => handleIdChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className={`w-full px-4 py-3 border rounded-xl text-sm font-mono transition focus:outline-none focus:ring-2 ${
                  errors[`${field.key}_text`]
                    ? 'border-red-300 bg-red-50 focus:ring-red-200'
                    : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
                }`}
              />
              {errors[`${field.key}_text`] && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors[`${field.key}_text`]}
                </p>
              )}
            </div>

            {/* File upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">{field.docLabel}</label>
              <div className={`border-2 border-dashed rounded-xl relative cursor-pointer transition ${
                files[field.key]    ? 'border-green-400 bg-green-50'
                : errors[field.key] ? 'border-red-300 bg-red-50'
                : 'border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30'
              }`}>
                <input
                  type="file"
                  accept=".jpg,.png,.pdf"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  onChange={e => handleFileChange(field.key, e)}
                />
                <div className="flex items-center gap-3 px-5 py-4 pointer-events-none">
                  {files[field.key] ? (
                    <>
                      <CheckCircle2 className="text-green-600 shrink-0" size={22} />
                      <div className="min-w-0">
                        <p className="font-bold text-green-800 text-sm truncate">{files[field.key]!.name}</p>
                        <p className="text-xs text-green-600">{(files[field.key]!.size / 1024).toFixed(0)} KB</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Upload className={errors[field.key] ? 'text-red-400' : 'text-slate-400'} size={22} />
                      <div>
                        <p className="font-semibold text-slate-700 text-sm">Click or drag to upload</p>
                        <p className="text-xs text-slate-400">PDF, JPG or PNG · max 5MB</p>
                      </div>
                    </>
                  )}
                </div>
                {files[field.key] && (
                  <button
                    onClick={e => { e.preventDefault(); e.stopPropagation(); removeFile(field.key); }}
                    className="absolute top-2 right-2 z-20 p-1 bg-white rounded-full shadow hover:text-red-500 transition pointer-events-auto"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              {errors[field.key] && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors[field.key]}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* ── Biometric Face Capture Section ─────────────────────────────────── */}
      <div className="border border-slate-200 rounded-2xl overflow-hidden">
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2">
          <Camera size={16} className="text-slate-500" />
          <span className="font-bold text-slate-800 text-sm">Live Face Capture (Biometric)</span>
          <span className="ml-auto text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">Required</span>
        </div>
        <div className="p-5">
          <BiometricCapture
            onCapture={handleBiometricCapture}
            onClear={handleBiometricClear}
            captured={biometricCaptured}
            capturedImage={biometricImage}
          />
          {errors.biometric && (
            <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.biometric}
            </p>
          )}
        </div>
      </div>

      {/* Submit error */}
      {errors.submit && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
          <p className="text-sm text-red-700">{errors.submit}</p>
        </div>
      )}

      {/* Submit */}
      {!onFilesChange && (
        <button
          disabled={isSubmitting}
          onClick={handleSubmit}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition shadow-lg flex items-center justify-center gap-2 group"
        >
          {isSubmitting
            ? <><Loader2 className="animate-spin" size={20} /> Submitting...</>
            : <><FileCheck size={20} /> Submit for Verification <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
        </button>
      )}
    </div>
  );
};