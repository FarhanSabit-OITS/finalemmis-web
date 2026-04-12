import React, { useState } from 'react';
import { UserProfile, UserRole } from '../types';
import { MARKETS } from '../constants';
import { Plus, Search, Shield, User, Store, Truck, MapPin, MoreVertical, Trash2, Lock, Box, ChevronLeft, Edit, Loader2, X, Check } from 'lucide-react';
import { ApiService } from '../services/api';
import { BulkImportWizard } from './BulkImportWizard';
import { UserProfile as UserProfileComponent } from './UserProfile';

interface UserManagementModuleProps {
  currentUser: UserProfile;
  initialRoleFilter?: string;
}

export const UserManagementModule: React.FC<UserManagementModuleProps> = ({ currentUser, initialRoleFilter = 'ALL' }) => {
  const [users, setUsers] = useState<any[]>([]); // Initialize empty for production

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState(initialRoleFilter);
  const [marketFilter, setMarketFilter] = useState('');
  const [markets, setMarkets] = useState<any[]>([]);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState<any>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // RBAC: Filtering users based on current user's scope
  const isSuperAdmin = currentUser.role === UserRole.SUPER_ADMIN;

  React.useEffect(() => {
    if (isSuperAdmin) {
      ApiService.auth.getMarkets().then((res: any) => {
        setMarkets(res.data?.data || []);
      }).catch(console.error);
    }
  }, [isSuperAdmin]);

  React.useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        // If filter is for admins, use the specialized endpoint
        if (roleFilter === 'MARKET_ADMIN' || roleFilter === 'ALL' && isSuperAdmin) {
           const res = await ApiService.auth.getAdmins({ 
             level: roleFilter === 'ALL' ? undefined : roleFilter, 
             marketId: marketFilter 
           }) as any;
           if (res.data.success) {
             setUsers(res.data.data);
           }
        } else {
           // Fallback to generic listing if needed, or keep previous logic
           // setUsers([]); 
        }
      } catch (err) {
        console.error("Fetch users error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, [roleFilter, marketFilter, isSuperAdmin]);

  const filteredUsers = users.filter(user => {
    // 1. RBAC Filter
    if (!isSuperAdmin && currentUser.marketId !== user.marketId) return false;
    
    // Global Market Filter
    if (isSuperAdmin && marketFilter && user.marketId !== marketFilter) return false;

    // 2. Search & Role Filter
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || user.role === UserRole[roleFilter as keyof typeof UserRole] || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const getMarketName = (marketId: string | null) => {
    if (!marketId) return 'Global / N/A';
    return MARKETS.find(m => m.id === marketId)?.name || marketId;
  };

  const handleCreateUser = () => {
    const role = prompt(`Enter Role (${isSuperAdmin ? 'MARKET_ADMIN, GATE_STAFF, SUPPORT' : 'VENDOR, GATE_STAFF'}):`);
    if (!role) return;

    // Simple RBAC validation for creation
    if (!isSuperAdmin && (role === UserRole.SUPER_ADMIN || role === UserRole.MARKET_ADMIN)) {
      alert("Insufficient permissions. Market Admins cannot create Admin accounts.");
      return;
    }

    const newUser = {
      id: `u-${Date.now()}`,
      name: 'New User',
      email: `new.${Date.now()}@mmis.ug`,
      role: role as UserRole,
      marketId: isSuperAdmin ? null : (currentUser.marketId ?? null), // Use nullish coalescing to ensure null instead of undefined
      status: 'ACTIVE'
    };

    setUsers([...users, newUser]);
  };

  const handleDeleteUser = (id: string, role: UserRole) => {
    if (!isSuperAdmin && role === UserRole.MARKET_ADMIN) {
      alert("Only Super Admin can remove Market Administrators.");
      return;
    }
    if (confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const handleUpdateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      setIsLoading(true);
      const res = await ApiService.auth.updateAdmin(editingUser.id, {
        name: editingUser.name,
        status: editingUser.status,
        level: editingUser.level,
        marketId: editingUser.marketId
      }) as any;

      if (res.data.success) {
        setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, ...editingUser } : u));
        setIsEditModalOpen(false);
        setEditingUser(null);
      }
    } catch (err) {
      alert("Failed to update admin profile.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isBulkModalOpen) {
    return (
      <div className="fixed inset-0 bg-slate-50 z-50 overflow-y-auto w-full h-full p-4 flex flex-col">
        <div className="max-w-7xl mx-auto w-full mb-4 mt-2">
          <button 
            onClick={() => setIsBulkModalOpen(false)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-lg hover:bg-slate-50 font-medium text-slate-700 transition-colors"
          >
            <ChevronLeft size={18} /> Back to User Management
          </button>
        </div>
        <div className="flex-1 max-w-7xl mx-auto w-full">
          <BulkImportWizard />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
          <p className="text-slate-500 text-sm">
            {isSuperAdmin ? 'System-wide access control.' : `Manage users for ${getMarketName(currentUser.marketId ?? null)}`}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsBulkModalOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-emerald-200"
          >
            <Box size={18} /> Bulk Import
          </button>
          <button
            onClick={handleCreateUser}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-blue-200"
          >
            <Plus size={18} /> Add User
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search users..."
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 outline-none"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="ALL">All Roles</option>
          {isSuperAdmin && <option value="MARKET_ADMIN">Market Admins</option>}
          <option value="VENDOR">Vendors</option>
          <option value="GATE_STAFF">Gate Staff</option>
          <option value="MARKET_AUTHORITY">Market Authority</option>
        </select>
        {isSuperAdmin && (
          <select
            className="px-4 py-2 border border-slate-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700 ring-1 ring-purple-200"
            value={marketFilter}
            onChange={(e) => setMarketFilter(e.target.value)}
          >
            <option value="">All Markets (Global)</option>
            {markets.map((m: any) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Market Context</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && users.length === 0 ? (
               <tr>
                 <td colSpan={5} className="px-6 py-12 text-center">
                   <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-2" />
                   <p className="text-slate-400 font-medium">Syncing registry...</p>
                 </td>
               </tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                        <User size={16} />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{user.name}</div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase border ${
                        user.level === 'NATIONAL_ADMIN' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                        user.level === 'MARKET_ADMIN' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                        'bg-slate-50 text-slate-700 border-slate-100'
                      }`}>
                      {user.level || user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600 flex items-center gap-2">
                    <MapPin size={14} className="text-slate-400" />
                    {user.marketName || getMarketName(user.marketId)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${
                       user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => { setViewingUser(user); setIsViewModalOpen(true); }}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                        title="View Full Profile & Identity"
                      >
                        <User size={16} />
                      </button>
                      {isSuperAdmin && (user.level || user.role === 'MARKET_ADMIN') && (
                        <button 
                          onClick={() => { setEditingUser(user); setIsEditModalOpen(true); }}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                        >
                          <Edit size={16} />
                        </button>
                      )}
                      <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors">
                        <Lock size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id, user.role)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
            {!isLoading && filteredUsers.length === 0 && (
               <tr>
                 <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">
                   No users found matching your criteria.
                 </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && editingUser && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
           <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                 <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Edit Administrator</h3>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Profile Overwrite</p>
                 </div>
                 <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-xl">
                    <X size={20} className="text-slate-400" />
                 </button>
              </div>
              
              <form onSubmit={handleUpdateAdmin} className="p-8 space-y-6">
                 <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Display Name</label>
                    <input 
                       type="text" 
                       value={editingUser.name}
                       onChange={(e) => setEditingUser({...editingUser, name: e.target.value})}
                       className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-bold text-slate-700" 
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">System Level</label>
                        <select 
                           value={editingUser.level}
                           onChange={(e) => setEditingUser({...editingUser, level: e.target.value})}
                           className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-bold text-slate-700"
                        >
                           <option value="NATIONAL_ADMIN">National</option>
                           <option value="DISTRICT_ADMIN">District</option>
                           <option value="CITY_ADMIN">City</option>
                           <option value="MARKET_MASTER">Market Master</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Account Status</label>
                        <select 
                           value={editingUser.status}
                           onChange={(e) => setEditingUser({...editingUser, status: e.target.value})}
                           className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-bold text-slate-700"
                        >
                           <option value="ACTIVE">Active</option>
                           <option value="SUSPENDED">Suspended</option>
                           <option value="PENDING_KYC">Pending KYC</option>
                        </select>
                    </div>
                 </div>

                 <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Market Management Scope</label>
                    <select 
                       value={editingUser.marketId || ''}
                       onChange={(e) => setEditingUser({...editingUser, marketId: e.target.value})}
                       className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all font-bold text-slate-700"
                    >
                       <option value="">Global (No specific market)</option>
                       {markets.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                 </div>

                 <div className="pt-4 flex gap-3">
                    <button 
                       type="button"
                       onClick={() => setIsEditModalOpen(false)}
                       className="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-2xl hover:bg-slate-200 transition-all active:scale-95"
                    >
                       Cancel
                    </button>
                    <button 
                       type="submit"
                       disabled={isLoading}
                       className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                       {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                       Save Changes
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* View Profile Modal */}
      {isViewModalOpen && viewingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-8 animate-in fade-in">
           <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto border border-slate-100 relative no-scrollbar">
              <div className="sticky top-0 right-0 p-6 z-50 flex justify-end">
                  <button 
                    onClick={() => setIsViewModalOpen(false)} 
                    className="p-3 bg-slate-900/10 hover:bg-slate-900/20 backdrop-blur-md text-slate-900 rounded-2xl transition-all hover:scale-110 active:scale-95 shadow-xl border border-white/20"
                  >
                     <X size={24} />
                  </button>
              </div>
              
              <div className="-mt-16">
                  <UserProfileComponent 
                    user={viewingUser} 
                    currentUserRole={currentUser.role}
                  />
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-center">
                  <button 
                    onClick={() => setIsViewModalOpen(false)}
                    className="px-8 py-3 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all active:scale-95 shadow-lg"
                  >
                    Close Profile View
                  </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};