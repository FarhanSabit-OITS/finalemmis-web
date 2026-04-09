import React, { useState } from 'react';
import { X, Send, UserCheck, Shield, Mail, Calendar, MapPin, Search } from 'lucide-react';
import { MARKETS } from '../../constants';

interface AdminInvitationModalProps {
  onClose: () => void;
  onInvite: (data: any) => void;
}

// Mock Registry of Assigned Market Admins
const ASSIGNED_REGISTRY = [
  { id: 'reg-1', name: 'John Okello', email: 'j.okello@mmis.ug', market: 'M001', joinDate: '2024-05-15' },
  { id: 'reg-2', name: 'Sarah Namono', email: 's.namono@mmis.ug', market: 'M002', joinDate: '2024-06-01' },
  { id: 'reg-3', name: 'Musa Kato', email: 'm.kato@mmis.ug', market: 'M003', joinDate: '2024-05-20' },
];

export const AdminInvitationModal: React.FC<AdminInvitationModalProps> = ({ onClose, onInvite }) => {
  const [activeTab, setActiveTab] = useState<'registry' | 'manual'>('registry');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    recipientName: '',
    marketId: '',
    adminLevel: 'MARKET_MASTER',
    ttlHours: '48'
  });

  const handleRegistrySelect = (person: typeof ASSIGNED_REGISTRY[0]) => {
    setFormData({
        ...formData,
        email: person.email,
        recipientName: person.name,
        marketId: person.market
    });
    setActiveTab('manual'); // Switch to review/send
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInvite(formData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-6 flex justify-between items-center text-white">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Shield size={24} className="text-blue-200" />
              Invite Administrative Personnel
            </h3>
            <p className="text-blue-100 text-sm mt-1 opacity-80">Establish secure access for Market Masters.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100">
          <button 
            onClick={() => setActiveTab('registry')}
            className={`flex-1 py-4 text-sm font-bold transition-all ${activeTab === 'registry' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Select from Registry
          </button>
          <button 
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-4 text-sm font-bold transition-all ${activeTab === 'manual' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/30' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Manual Entry / Review
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'registry' ? (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search assigned personnel by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
                />
              </div>

              <div className="grid gap-3">
                {ASSIGNED_REGISTRY.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase())).map(person => (
                  <div key={person.id} className="group p-4 border border-slate-100 rounded-2xl hover:border-blue-200 hover:bg-blue-50/50 transition-all flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                        <UserCheck size={24} />
                      </div>
                      <div>
                        <div className="font-bold text-slate-800">{person.name}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1">
                          <Mail size={12} /> {person.email}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-3">
                           <span className="flex items-center gap-1"><MapPin size={10}/> {person.market}</span>
                           <span className="flex items-center gap-1"><Calendar size={10}/> Joined {person.joinDate}</span>
                        </div>
                      </div>
                    </div>
                    <button 
                        onClick={() => handleRegistrySelect(person)}
                        className="px-4 py-2 bg-white text-blue-600 border border-blue-200 rounded-lg text-xs font-bold hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                    >
                        Select
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 animate-in slide-in-from-right-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Recipient Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.recipientName}
                    onChange={(e) => setFormData({...formData, recipientName: e.target.value})}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Full Government Name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Government Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="email" 
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 font-medium"
                        placeholder="name@mmis.ug"
                    />
                  </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Assigned Market</label>
                    <select 
                        required
                        value={formData.marketId}
                        onChange={(e) => setFormData({...formData, marketId: e.target.value})}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="">Select Target Market</option>
                        {MARKETS.map(m => (
                            <option key={m.id} value={m.id}>{m.name} ({m.id})</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Admin Level</label>
                    <select 
                        value={formData.adminLevel}
                        onChange={(e) => setFormData({...formData, adminLevel: e.target.value})}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="MARKET_MASTER">Market Master</option>
                        <option value="CITY_ADMIN">City Admin</option>
                        <option value="DISTRICT_ADMIN">District Admin</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Link Expiry (TTL)</label>
                    <select 
                        value={formData.ttlHours}
                        onChange={(e) => setFormData({...formData, ttlHours: e.target.value})}
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                        <option value="24">24 Hours</option>
                        <option value="48">48 Hours</option>
                        <option value="72">72 Hours</option>
                        <option value="168">1 Week</option>
                    </select>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex gap-3 text-amber-800 text-sm">
                <Shield size={20} className="flex-shrink-0 text-amber-600 mt-0.5" />
                <p>
                  <strong>Trust-Handshake required</strong>: After accepting this invitation, the admin will remain in a <em>Provisional</em> state until a Market Authority personnel physically verifies their credentials.
                </p>
              </div>

              <div className="flex gap-4 pt-2">
                 <button 
                  type="button"
                  onClick={() => setActiveTab('registry')} 
                  className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all"
                 >
                   Back to Registry
                 </button>
                 <button 
                  type="submit"
                  className="flex-2 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
                 >
                   <Send size={18} /> Send Invitation Link
                 </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
