import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Lock, Loader2, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { ApiService } from '../services/api';

export const SetVendorPassword: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [vendorInfo, setVendorInfo] = useState<{
    email: string;
    firstName: string;
    lastName: string;
    businessName: string;
  } | null>(null);

  const [token, setToken] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });

  // Fetch vendor info on mount
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams(window.location.search);
        const urlToken = params.get('token');

        if (!urlToken) {
          setError('No verification token found in URL');
          return;
        }

        setToken(urlToken);
        console.log('🔑 Token from URL:', urlToken.substring(0, 20) + '...');

        const response = await ApiService.auth.verifyVendorEmail(urlToken);
        console.log('✅ Verify response:', response.data);
        
        if (response.data.success) {
          setVendorInfo(response.data.data);
        } else {
          setError(response.data.message || 'Invalid verification link');
        }
      } catch (err: any) {
        console.error('❌ Error verifying email:', err);
        setError(err.response?.data?.message || 'Failed to verify email. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.password) {
      setError('Password is required');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Password strength validation
    const hasUpperCase = /[A-Z]/.test(formData.password);
    const hasLowerCase = /[a-z]/.test(formData.password);
    const hasNumbers = /\d/.test(formData.password);
    const hasSpecialChar = /[!@#$%^&*]/.test(formData.password);

    if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
      setError('Password must contain uppercase, lowercase, and numbers');
      return;
    }

    try {
      setSubmitting(true);
      if (!token) {
        setError('Verification token missing');
        return;
      }

      console.log('📤 Submitting password with token:', token.substring(0, 20) + '...');
      const response = await ApiService.auth.setVendorPassword(token, formData.password);
      
      if (response.data.success) {
        setSuccess(true);
        // Redirect to login after 2 seconds
        setTimeout(() => {
          onComplete();
        }, 2000);
      } else {
        setError(response.data.message || 'Failed to set password');
      }
    } catch (err: any) {
      console.error('❌ Error setting password:', err);
      const errorMsg = err.response?.data?.message || 'Failed to set password. Please try again.';
      if (errorMsg.includes('expired')) {
        setError(errorMsg + ' Please request a new verification link.');
      } else {
        setError(errorMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-blue-600" size={32} />
            <p className="text-slate-600 font-semibold">Verifying your account...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="flex flex-col items-center gap-4">
            <div className="bg-red-100 rounded-full p-4">
              <AlertCircle className="text-red-600" size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Verification Failed</h2>
            <p className="text-slate-600 text-center text-sm">{error}</p>
            <button
              onClick={() => window.location.href = '/'}
              className="w-full mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (success && vendorInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle className="text-green-600" size={32} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Account Activated!</h2>
          <p className="text-slate-600 mb-6">
            Your password has been set successfully. You can now log in with your email and password.
          </p>
          <p className="text-xs text-slate-500 mb-6">
            Redirecting to login page in 2 seconds...
          </p>
          <Loader2 className="animate-spin text-blue-600 mx-auto" size={24} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
          <div className="flex items-center gap-3 mb-2">
            <Lock className="text-white" size={24} />
            <h1 className="text-2xl font-bold text-white">Set Your Password</h1>
          </div>
          <p className="text-blue-100 text-sm">Complete your vendor account setup</p>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Vendor Info */}
          {vendorInfo && (
            <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <p className="text-xs font-bold text-slate-600 uppercase mb-3">Vendor Information</p>
              <div className="space-y-2">
                <div>
                  <p className="text-sm font-bold text-slate-900">{vendorInfo.businessName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-600">{vendorInfo.firstName} {vendorInfo.lastName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-mono">{vendorInfo.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-start gap-3">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Password Field */}
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase block mb-2">
                Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                At least 8 characters with uppercase, lowercase, and numbers
              </p>
            </div>

            {/* Confirm Password Field */}
            <div>
              <label className="text-xs font-bold text-slate-700 uppercase block mb-2">
                Confirm Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || !formData.password || !formData.confirmPassword}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-bold py-2.5 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  Setting up account...
                </>
              ) : (
                <>
                  <span>Activate Account</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="text-xs text-slate-500 text-center mt-6">
            This link expires in 24 hours. After that, contact your market administrator.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SetVendorPassword;
