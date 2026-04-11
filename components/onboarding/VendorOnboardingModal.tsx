import React, { useState } from "react";
import { UserProfile } from "../../types";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { ApiService } from "../../services/api";
import { Mail, Lock, Building2, Store, Tag, KeyRound, Loader2, ArrowRight, ShieldCheck } from "lucide-react";

interface VendorOnboardingModalProps {
  user: UserProfile;
  onComplete: (newEmail: string) => void;
  onCancel: () => void;
}

export const VendorOnboardingModal: React.FC<VendorOnboardingModalProps> = ({ user, onComplete, onCancel }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Try to parse out the seed format shop name, but usually it's just defaulting to something.
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("General Merchandise");

  // The facility that the vendor is theoretically attached to
  const facility = user.facilities && user.facilities.length > 0 ? user.facilities[0] : null;

  const handleNext = () => {
    setErrorMsg("");
    if (!email || !password || !confirmPassword) {
      setErrorMsg("Please fill in all security fields.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    setStep(2);
  };

  const handleSubmit = async () => {
    setErrorMsg("");
    if (!businessName || !category) {
      setErrorMsg("Please fill in your shop business details.");
      return;
    }

    setLoading(true);
    try {
      await ApiService.auth.vendorOnboarding({
        email,
        password,
        businessName,
        category,
        facilityCode: facility?.uniqueCode
      });
      // Clean success, pass control back up
      onComplete(email);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Failed to complete setup. Ensure the new email is not already taken.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in">
      <Card className="max-w-xl w-full relative overflow-hidden rounded-[24px] border-none shadow-2xl bg-white">
        
        {/* Header Ribbon */}
        <div className="bg-indigo-600 px-8 py-6 relative overflow-hidden">
          <div className="absolute -right-4 -top-12 opacity-10">
            <ShieldCheck size={120} />
          </div>
          <h2 className="text-2xl font-black text-white relative z-10 flex border-b-2 border-indigo-400 pb-2">
            Secure Account Setup
          </h2>
          <p className="text-indigo-100 mt-2 font-medium relative z-10 text-sm">
            Welcome! Complete your mandated profile configuration to initialize your Market Dashboard.
          </p>
        </div>

        <div className="p-8">
          
          {/* Timeline Indicators */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-indigo-600' : 'bg-slate-100'}`} />
            <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-indigo-600' : 'bg-slate-100'}`} />
          </div>

          {errorMsg && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold mb-6 flex items-center shadow-inner border border-red-100">
              {errorMsg}
            </div>
          )}

          {step === 1 ? (
            <div className="animate-in slide-in-from-right-4 fade-in duration-300">
              <h3 className="text-lg font-black text-slate-800 mb-6 uppercase tracking-wider flex items-center gap-2">
                <KeyRound size={18} className="text-indigo-600" /> Security Credentials
              </h3>
              
              <div className="space-y-5">
                <Input
                  label="New Secure Email *"
                  icon={Mail}
                  placeholder="vendor.contact@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  label="New Password *"
                  type="password"
                  icon={Lock}
                  placeholder="minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Input
                  label="Confirm Password *"
                  type="password"
                  icon={Lock}
                  placeholder="repeat the new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <div className="mt-8 flex gap-4">
                <Button 
                  variant="outline" 
                  className="flex-1 font-bold h-12"
                  onClick={onCancel}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1 font-black shadow-lg shadow-indigo-100 h-12 bg-indigo-600 text-white flex items-center justify-center gap-2"
                  onClick={handleNext}
                >
                  Next Step <ArrowRight size={16} />
                </Button>
              </div>
            </div>
          ) : (
            <div className="animate-in slide-in-from-right-4 fade-in duration-300">
              <h3 className="text-lg font-black text-slate-800 mb-6 uppercase tracking-wider flex items-center gap-2">
                <Store size={18} className="text-indigo-600" /> Verify Shop Details
              </h3>
              
              <div className="space-y-5">
                {/* Pre-filled & Locked Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Assigned Facility</label>
                    <div className="px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-bold flex items-center gap-2 cursor-not-allowed">
                       <Building2 size={16} className="opacity-50"/> {facility?.unitNumber || 'Unassigned'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Authority Key</label>
                    <div className="px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-bold font-mono text-xs cursor-not-allowed truncate">
                       {facility?.uniqueCode || 'SYS-NIL'}
                    </div>
                  </div>
                </div>

                <div className="h-px bg-slate-100 w-full my-6"></div>

                {/* Editable Fields */}
                <Input
                  label="Shop / Business Name *"
                  icon={Store}
                  placeholder="e.g. Mama Traders Ltd"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
                
                <div className="mb-4">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                    <Tag size={14} className="text-indigo-600" /> Business Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium"
                  >
                    <option value="General Merchandise">General Merchandise</option>
                    <option value="Food & Produce">Food & Produce</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Clothing & Apparel">Clothing & Apparel</option>
                    <option value="Services">Services (Salons, Tailoring, etc.)</option>
                    <option value="Hardware">Hardware & Tools</option>
                  </select>
                </div>

              </div>

              <div className="mt-8 flex gap-4">
                <Button 
                  variant="outline" 
                  className="w-1/3 font-bold h-12"
                  onClick={() => setStep(1)}
                  disabled={loading}
                >
                  Back
                </Button>
                <Button 
                  className="flex-1 font-black shadow-lg shadow-indigo-100 h-12 bg-indigo-600 text-white"
                  onClick={handleSubmit}
                  loading={loading}
                >
                  {loading ? <Loader2 className="animate-spin" /> : "Complete Setup"}
                </Button>
              </div>
            </div>
          )}

        </div>
      </Card>
    </div>
  );
};
