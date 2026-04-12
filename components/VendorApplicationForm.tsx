import React, { useState } from 'react';
import { CITIES, MARKETS } from '../constants';
import { ShieldCheck, CheckCircle2, User, MapPin, Mail, Phone, ShoppingBag } from 'lucide-react';
import { z } from 'zod';
import { VendorKYCForm } from './VendorKYCForm';
import { ApiService } from '../services/api';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-bold">
          <ShieldCheck className="inline mr-2" size={14} /> Critical UI Handshake Failure
        </div>
      );
    }
    return this.props.children;
  }
}

interface VendorApplicationFormProps {
  onCancel: () => void;
  onSubmit: (data: any) => void;
}

// Zod Schema Definition
// Removed 'password' field as this form is used by already authenticated users applying for vendor status.
const vendorSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be valid"),
  cityId: z.string().min(1, "Please select a city"),
  marketId: z.string().min(1, "Please select a market"),
  unitNumber: z.string().min(1, "Facility unit number is required"),
});

export const VendorApplicationForm: React.FC<VendorApplicationFormProps> = ({ onCancel, onSubmit }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    cityId: '',
    marketId: '',
    unitNumber: '',
  });
  
  const [documents, setDocuments] = useState<{
    nid: File | null;
    license: File | null;
  }>({ nid: null, license: null });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');
  const [shopStatus, setShopStatus] = useState<'IDLE' | 'CHECKING' | 'AVAILABLE' | 'OCCUPIED' | 'NOT_FOUND'>('IDLE');
  const [isLocked, setIsLocked] = useState(false);

  // Auto-fill logic for existing/seeded vendors
  useEffect(() => {
    const checkExistingVendor = async () => {
      const user = ApiService.auth.getCurrentUser();
      if (!user) return;

      // Rule: Seeded vendors match by email prefix or existing profile
      if (user.vendorId || user.role === 'Vendor') {
          setLoading(true);
          try {
              // Priority 1: User Profile already has market/facility
              if (user.marketId && user.facilities?.[0]) {
                  setFormData(prev => ({
                    ...prev,
                    fullName: user.name,
                    email: user.email,
                    marketId: user.marketId!,
                    unitNumber: user.facilities![0].unitNumber,
                    cityId: MARKETS.find(m => m.id === user.marketId)?.cityId || ''
                  }));
                  setIsLocked(true);
                  setShopStatus('AVAILABLE');
              }
          } catch (e) {
              console.error("Auto-fill failed", e);
          } finally {
              setLoading(false);
          }
      } else {
          // New user applying: Pre-fill base profile info
          setFormData(prev => ({ ...prev, fullName: user.name, email: user.email }));
      }
    };
    checkExistingVendor();
  }, []);

  // Real-time Shop Verification
  useEffect(() => {
    if (formData.marketId && formData.unitNumber && !isLocked) {
        const verify = async () => {
            setShopStatus('CHECKING');
            try {
                const res = await ApiService.vendors.checkFacilityAvailability(formData.marketId, formData.unitNumber);
                if (res.data.success) {
                    const { exists, occupied } = res.data.data;
                    if (!exists) setShopStatus('NOT_FOUND');
                    else if (occupied) setShopStatus('OCCUPIED');
                    else setShopStatus('AVAILABLE');
                }
            } catch (e) {
                setShopStatus('IDLE');
            }
        };
        const timer = setTimeout(verify, 800);
        return () => clearTimeout(timer);
    }
  }, [formData.marketId, formData.unitNumber, isLocked]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
    setGlobalError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError('');
    
    // Validate with Zod
    const result = vendorSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0].toString()] = issue.message;
        }
      });
      setErrors(fieldErrors);
      setGlobalError('Please fix the errors in the form.');
      return;
    }

    if (!isKycValid || !documents.nid || !documents.license) {
        setGlobalError('Please complete the KYC Documents section.');
        return;
    }

    // Submit payload
    onSubmit({ ...formData, documents });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-4">
        <h3 className="text-sm font-bold text-blue-900 mb-1 flex items-center gap-2">
          <ShoppingBag size={16} /> Vendor Access Application
        </h3>
        <p className="text-xs text-blue-700">
          Complete your business profile and upload identification to request official vendor status and facility allocation.
        </p>
      </div>

      {globalError && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-start gap-2 animate-in slide-in-from-top-2">
          <ShieldCheck size={16} className="mt-0.5 shrink-0" />
          {globalError}
        </div>
      )}

      <div className="space-y-4">
        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Business & Contact Details</h4>
        
        {/* Personal Info */}
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Full Legal Name" 
            className={`w-full pl-10 pr-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${errors.fullName ? 'border-red-500 bg-red-50' : 'border-slate-300'}`}
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
          />
          {errors.fullName && <p className="text-xs text-red-500 mt-1 ml-1">{errors.fullName}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
            <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="email" 
                    placeholder="Email Address" 
                    className={`w-full pl-10 pr-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${errors.email ? 'border-red-500 bg-red-50' : 'border-slate-300'}`}
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                />
                {errors.email && <p className="text-xs text-red-500 mt-1 ml-1">{errors.email}</p>}
            </div>
            <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Phone Number" 
                    className={`w-full pl-10 pr-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none ${errors.phone ? 'border-red-500 bg-red-50' : 'border-slate-300'}`}
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                />
                {errors.phone && <p className="text-xs text-red-500 mt-1 ml-1">{errors.phone}</p>}
            </div>
        </div>

        {/* Location Info */}
        <div className="grid grid-cols-2 gap-3">
            <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <select 
                    value={formData.cityId}
                    onChange={(e) => handleChange('cityId', e.target.value)}
                    disabled={isLocked}
                    className={`w-full pl-10 pr-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none bg-white appearance-none disabled:bg-slate-50 disabled:text-slate-500 ${errors.cityId ? 'border-red-500 bg-red-50' : 'border-slate-300'}`}
                >
                    <option value="">Select City</option>
                    {CITIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {errors.cityId && <p className="text-xs text-red-500 mt-1 ml-1">{errors.cityId}</p>}
            </div>
            <div className="relative">
                <ShoppingBag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <select 
                    value={formData.marketId}
                    onChange={(e) => handleChange('marketId', e.target.value)}
                    disabled={!formData.cityId || isLocked}
                    className={`w-full pl-10 pr-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none bg-white appearance-none disabled:bg-slate-50 disabled:text-slate-500 ${errors.marketId ? 'border-red-500 bg-red-50' : 'border-slate-300'}`}
                >
                    <option value="">Select Market</option>
                    {MARKETS.filter(m => m.cityId === formData.cityId).map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                </select>
                {errors.marketId && <p className="text-xs text-red-500 mt-1 ml-1">{errors.marketId}</p>}
            </div>
        </div>

        <ErrorBoundary>
            <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Requested Unit Number (e.g. A-101)" 
                    disabled={isLocked}
                    className={`w-full pl-10 pr-[110px] py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50 disabled:text-slate-500 ${errors.unitNumber || shopStatus === 'OCCUPIED' || shopStatus === 'NOT_FOUND' ? 'border-red-500 bg-red-50' : 'border-slate-300'}`}
                    value={formData.unitNumber}
                    onChange={(e) => handleChange('unitNumber', e.target.value)}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    {shopStatus === 'CHECKING' && <RefreshCw size={14} className="text-blue-500 animate-spin" />}
                    {shopStatus === 'AVAILABLE' && <CheckCircle2 size={16} className="text-green-500" />}
                    {shopStatus === 'OCCUPIED' && <AlertTriangle size={16} className="text-red-500" />}
                    {shopStatus === 'NOT_FOUND' && <ShieldCheck size={16} className="text-red-400" />}
                    <span className={`text-[9px] font-black uppercase tracking-tighter ${
                        shopStatus === 'AVAILABLE' ? 'text-green-600' :
                        shopStatus === 'OCCUPIED' ? 'text-red-600' :
                        shopStatus === 'NOT_FOUND' ? 'text-red-400' :
                        'text-slate-400'
                    }`}>
                        {shopStatus.replace('_', ' ')}
                    </span>
                </div>
                {errors.unitNumber && <p className="text-xs text-red-500 mt-1 ml-1">{errors.unitNumber}</p>}
                {shopStatus === 'OCCUPIED' && <p className="text-[10px] text-red-600 mt-1 ml-1 font-bold">This unit is currently assigned to another vendor.</p>}
                {shopStatus === 'NOT_FOUND' && <p className="text-[10px] text-red-400 mt-1 ml-1 font-bold">Facility ID not recognized in this market registry.</p>}
            </div>
        </ErrorBoundary>

        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mt-6">KYC Documents</h4>
        
        {/* Reused VendorKYCForm Component */}
        <VendorKYCForm 
            onFilesChange={(files, isValid) => {
                setDocuments(files);
                setIsKycValid(isValid);
                if(isValid) setGlobalError('');
            }}
        />

      </div>

      <div className="pt-4 flex gap-3">
        <button 
          onClick={onCancel}
          type="button" 
          className="flex-1 py-3 text-slate-500 hover:bg-slate-50 rounded-lg font-medium transition-colors"
        >
          Cancel
        </button>
        <button 
          onClick={handleSubmit}
          type="button" 
          className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
        >
          Submit Application <CheckCircle2 size={18} />
        </button>
      </div>
    </div>
  );
};