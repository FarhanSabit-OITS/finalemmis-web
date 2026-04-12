import React, { useState, useEffect } from 'react';
import { User, Mail, Lock, Camera, Save, MapPin, Building2, Loader2, AlertCircle, QrCode } from 'lucide-react';
import { ApiService } from '../services/api';
import { DigitalIdentityCard } from './DigitalIdentityCard';

export const ProfileSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    businessId: '',
    marketName: '',
    secondaryLabel: '',
    unitNumber: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    mmisId: '',
    personalQRCode: '',
    role: '',
  });

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await ApiService.auth.getMe();
      const userData = response.data.data;

      setFormData(prev => ({
        ...prev,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        businessId: userData.businessId,
        marketName: userData.marketName || 'N/A',
        secondaryLabel: userData.secondaryLabel,
        unitNumber: userData.unitNumber || 'N/A',
        mmisId: userData.mmisId || '',
        personalQRCode: userData.personalQRCode || '',
        role: userData.role || ''
      }));
    } catch (err: any) {
      console.error('Failed to fetch profile:', err);
      setError('Failed to load profile settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
    setSuccess(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      // 1. Update Profile (Name)
      await ApiService.auth.updateProfile(formData.name);

      // 2. Change Password if fields are filled
      if (formData.currentPassword || formData.newPassword || formData.confirmPassword) {
        if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
          throw new Error('All password fields are required to change password');
        }
        if (formData.newPassword !== formData.confirmPassword) {
          throw new Error('New passwords do not match');
        }
        await ApiService.auth.changePassword({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword
        });

        // Clear password fields on success
        setFormData(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
      }

      setSuccess("Profile settings updated successfully!");

      // Update local storage name if possible or just fresh fetch
      fetchProfile();

    } catch (err: any) {
      console.error('Save failed:', err);
      setError(err.response?.data?.message || err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <span className="ml-3 text-slate-600 font-medium">Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Profile Settings</h2>
          <p className="text-slate-500 text-sm">Manage your account settings and preferences.</p>
        </div>
        {success && (
          <div className="bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm font-medium border border-green-200 flex items-center gap-2 animate-in slide-in-from-top-2">
            <Save size={16} /> {success}
          </div>
        )}
        {error && (
          <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm font-medium border border-red-200 flex items-center gap-2 animate-in slide-in-from-top-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Avatar */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full bg-slate-100 border-4 border-white shadow-lg overflow-hidden flex items-center justify-center text-slate-300">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={64} />
                )}
              </div>
              <label className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full text-white hover:bg-blue-700 cursor-pointer shadow-sm transition-transform hover:scale-110">
                <Camera size={16} />
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            </div>
            <h3 className="mt-4 font-bold text-slate-900">{formData.name}</h3>
            <p className="text-xs text-slate-500">{formData.secondaryLabel}</p>

            <div className="w-full mt-6 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 p-2 rounded">
                <Building2 size={14} className="text-blue-500" />
                <span>Unit: {formData.unitNumber}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 p-2 rounded">
                <MapPin size={14} className="text-red-500" />
                <span>{formData.marketName}</span>
              </div>
            </div>

            {/* Digital Identity Preview */}
            <div className="w-full mt-8 pt-8 border-t border-slate-100">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 text-center">Your Digital Identity</h4>
                {formData.mmisId ? (
                    <div className="scale-[0.85] -mx-8 -my-10 origin-top">
                        <DigitalIdentityCard 
                            id={formData.mmisId}
                            name={formData.name}
                            role={formData.role}
                            marketName={formData.marketName}
                            qrValue={formData.mmisId}
                        />
                    </div>
                ) : (
                    <div className="p-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl text-center">
                        <QrCode size={32} className="mx-auto text-slate-300 mb-2 opacity-20" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID Not Issued</p>
                    </div>
                )}
                <p className="text-[8px] text-slate-400 mt-6 text-center italic">
                    Universal Identity Protocol v1.0.0
                </p>
            </div>
          </div>
        </div>

        {/* Right Column: Forms */}
        <div className="md:col-span-2 space-y-6">
          {/* General Info */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <User size={18} className="text-blue-600" /> Personal Information
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Email Address (Read Only)</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                      type="email"
                      value={formData.email}
                      disabled
                      className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Phone Number (Read Only)</label>
                  <input
                    type="text"
                    value={formData.phone}
                    disabled
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Lock size={18} className="text-amber-600" /> Security & Password
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  placeholder="Verify current password"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="Min. 8 characters"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat new password"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={fetchProfile}
              className="px-6 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 active:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-lg shadow-blue-200 flex items-center gap-2 disabled:bg-blue-300 disabled:shadow-none transition-all active:scale-95"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

