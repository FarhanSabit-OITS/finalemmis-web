import React from 'react';
import { UserProfile as UserProfileType, UserRole } from '../types';
import { User, Shield, Briefcase, Mail, Phone, MapPin, Calendar, Edit, QrCode, Loader2, Check } from 'lucide-react';
import { DigitalIdentityCard } from './DigitalIdentityCard';
import { ApiService } from '../services/api';

interface UserProfileProps {
  user: UserProfileType;
  onEdit?: () => void;
  currentUserRole?: UserRole; // Role of the person viewing the profile
}

export const UserProfile: React.FC<UserProfileProps> = ({ user, onEdit, currentUserRole }) => {
  const [isIssuing, setIsIssuing] = React.useState(false);
  const [localUser, setLocalUser] = React.useState(user);

  const isAdmin = currentUserRole === UserRole.SUPER_ADMIN || 
                  currentUserRole === UserRole.MARKET_ADMIN || 
                  currentUserRole === UserRole.CITY_ADMIN;

  const handleIssueIdentity = async () => {
    try {
      setIsIssuing(true);
      const response = await ApiService.auth.issueIdentity(user.id) as any;
      if (response.data.success) {
        setLocalUser({
          ...localUser,
          mmisId: response.data.data.mmisId,
          personalQRCode: response.data.data.personalQRCode
        });
      }
    } catch (error) {
      console.error('Failed to issue identity:', error);
      alert('Failed to issue digital identity. Please contact support.');
    } finally {
      setIsIssuing(false);
    }
  };

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case UserRole.SUPER_ADMIN: return 'bg-purple-100 text-purple-700 border-purple-200';
      case UserRole.MARKET_ADMIN: return 'bg-blue-100 text-blue-700 border-blue-200';
      case UserRole.VENDOR: return 'bg-green-100 text-green-700 border-green-200';
      case UserRole.SUPPLIER: return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Header Cover */}
        <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600 relative">
          <div className="absolute -bottom-12 left-8">
            <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-lg">
               <div className="w-full h-full bg-slate-200 rounded-xl flex items-center justify-center text-slate-500 text-2xl font-bold">
                  {user.name[0]}
               </div>
            </div>
          </div>
        </div>

        <div className="pt-16 pb-8 px-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-black text-slate-900">{user.name}</h1>
              <p className="text-slate-500 text-sm flex items-center gap-2 mt-1">
                 <Mail size={14} /> {user.email}
              </p>
            </div>
            <button 
                onClick={onEdit}
                className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
            >
                <Edit size={16} /> Edit Profile
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             {/* Left Column: Role & Status */}
             <div className="space-y-6">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Account Role</h3>
                    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold border ${getRoleBadgeColor(user.role)}`}>
                        <Shield size={16} /> {user.role.replace('_', ' ')}
                    </span>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                        {user.role === UserRole.SUPER_ADMIN && "Full system access. Can manage admins and global settings."}
                        {user.role === UserRole.MARKET_ADMIN && "Market-level access. Can manage vendors, staff, and tickets."}
                        {user.role === UserRole.VENDOR && "Vendor access. Can manage facility inventory, orders, and payments."}
                    </p>
                </div>

                <div className="flex gap-4">
                    <div className="flex-1 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                        <div className="text-slate-400 mb-1"><Briefcase size={20} /></div>
                        <div className="font-bold text-slate-900">Active</div>
                        <div className="text-xs text-slate-500">Account Status</div>
                    </div>
                    <div className="flex-1 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
                        <div className="text-slate-400 mb-1"><Calendar size={20} /></div>
                        <div className="font-bold text-slate-900">Oct 2023</div>
                        <div className="text-xs text-slate-500">Member Since</div>
                    </div>
                </div>
             </div>

             {/* Right Column: Details */}
             <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Entity Details</h3>
                
                <div className="flex items-center gap-4 p-3 border-b border-slate-50">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <MapPin size={16} />
                    </div>
                    <div>
                        <div className="text-xs text-slate-500">Assigned Market</div>
                        <div className="text-sm font-bold text-slate-800">{user.marketId || 'Global / Not Assigned'}</div>
                    </div>
                </div>

                <div className="flex items-center gap-4 p-3 border-b border-slate-50">
                    <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                        <Shield size={16} />
                    </div>
                    <div>
                        <div className="text-xs text-slate-500">KYC Status</div>
                        <div className={`text-sm font-bold ${user.isVerified ? 'text-green-600' : 'text-amber-600'}`}>
                            {user.isVerified ? 'Verified' : 'Pending Verification'}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4 p-3 border-b border-slate-50">
                    <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                        <Phone size={16} />
                    </div>
                    <div>
                        <div className="text-xs text-slate-500">Contact Number</div>
                        <div className="text-sm font-bold text-slate-800">+256 700 000000</div>
                    </div>
                </div>
             </div>
          </div>

          {/* Digital Identity Section */}
          <div className="mt-12 pt-12 border-t border-slate-100 italic">
             <div className="flex flex-col md:flex-row gap-12 items-start">
                <div className="flex-1 space-y-6">
                    <div>
                        <h3 className="text-xl font-black text-slate-900 flex items-center gap-3">
                            <div className="p-2 bg-indigo-600 text-white rounded-xl">
                                <QrCode size={20} />
                            </div>
                            MMIS Digital Identity
                        </h3>
                        <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                            This unique system-generated identity is required for gate verification, trust handshakes, and official market showcasing. It remains valid as long as your account is active.
                        </p>
                    </div>

                    {!localUser.mmisId ? (
                        <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl">
                            <h4 className="font-bold text-amber-900 flex items-center gap-2 mb-2">
                                <Shield size={18} /> Identity Not Issued
                            </h4>
                            <p className="text-amber-700 text-xs leading-relaxed mb-4">
                                This user does not have an active MMIS Digital Identity yet. Verified accounts should be issued an identity by an authorized administrator.
                            </p>
                            {isAdmin && (
                                <button 
                                    onClick={handleIssueIdentity}
                                    disabled={isIssuing}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                >
                                    {isIssuing ? <Loader2 className="animate-spin" /> : <Shield size={18} />}
                                    Issue Universal Identity
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="bg-green-50 border border-green-200 p-4 rounded-2xl flex items-center gap-3">
                                <div className="p-2 bg-green-100 text-green-600 rounded-full">
                                    <Check size={16} />
                                </div>
                                <div>
                                    <div className="text-sm font-bold text-green-900">Identity Active</div>
                                    <div className="text-[10px] text-green-600 font-bold uppercase tracking-widest">Verified MMIS Protocol</div>
                                </div>
                            </div>
                            {isAdmin && (
                                <button 
                                    onClick={handleIssueIdentity}
                                    disabled={isIssuing}
                                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 underline flex items-center gap-1"
                                >
                                    {isIssuing ? <Loader2 size={12} className="animate-spin" /> : 'Regenerate / Update Identity'}
                                </button>
                            )}
                        </div>
                    )}
                </div>

                <div className="shrink-0 w-full md:w-auto">
                    {localUser.mmisId ? (
                        <DigitalIdentityCard 
                            id={localUser.mmisId}
                            name={localUser.name}
                            role={localUser.role}
                            marketName={localUser.marketId || 'Universal'}
                            qrValue={localUser.mmisId} // Using ID as QR payload for verification
                        />
                    ) : (
                        <div className="w-full md:w-[320px] aspect-[3/4] bg-slate-50 border-2 border-dashed border-slate-200 rounded-[3rem] flex flex-col items-center justify-center text-slate-300 p-8 text-center">
                            <QrCode size={64} className="mb-4 opacity-20" />
                            <p className="text-xs font-bold uppercase tracking-widest opacity-40">Digital Card Preview Unavailable</p>
                        </div>
                    )}
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};