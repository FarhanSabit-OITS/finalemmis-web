import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Building2, 
  Users, 
  Store, 
  ShieldCheck, 
  Save,
  Plus,
  Trash2,
  ChevronRight,
  UserPlus
} from 'lucide-react';
import { City, UserRole } from '../../types';

interface MarketFormProps {
  initialData?: any;
  onSave: (data: any) => void;
  onCancel: () => void;
  cities: City[];
}

export const MarketForm: React.FC<MarketFormProps> = ({ 
  initialData, 
  onSave, 
  onCancel,
  cities 
}) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    address: initialData?.address || '',
    cityId: initialData?.cityId || '',
    marketType: initialData?.marketType || 'PERMANENT',
    masterEmail: initialData?.marketMasters?.[0]?.user?.email || '',
    levels: initialData?.levels || [{ id: 'L1', name: 'Ground Floor', sections: 1 }],
    facilities: initialData?.facilities || [],
    stakeholders: initialData?.stakeholders || []
  });

  const [activeTab, setActiveTab] = useState<'GENERAL' | 'STRUCTURE' | 'STAKEHOLDERS'>('GENERAL');

  const addLevel = () => {
    const nextId = `L${formData.levels.length + 1}`;
    setFormData(prev => ({
      ...prev,
      levels: [...prev.levels, { id: nextId, name: `Floor ${formData.levels.length + 1}`, sections: 1 }]
    }));
  };

  const removeLevel = (id: string) => {
    setFormData(prev => ({
      ...prev,
      levels: prev.levels.filter(l => l.id !== id)
    }));
  };

  const addStakeholder = () => {
    setFormData(prev => ({
      ...prev,
      stakeholders: [...prev.stakeholders, { name: '', type: 'STAFF', role: 'GATE_COUNTER', assignment: 'MARKET_AUTHORITY' }]
    }));
  };

  const updateStakeholder = (index: number, field: string, value: string) => {
    const updated = [...formData.stakeholders];
    updated[index] = { ...updated[index], [field]: value };
    setFormData(prev => ({ ...prev, stakeholders: updated }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex justify-end animate-in fade-in duration-300">
      <div className="w-full max-w-4xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
        
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              {initialData ? 'Update Market Registry' : 'Register New Market'}
            </h2>
            <p className="text-slate-500 font-medium mt-1">Configure structural and administrative parameters</p>
          </div>
          <button 
            onClick={onCancel}
            className="p-3 hover:bg-white hover:shadow-md rounded-2xl transition-all text-slate-400 hover:text-slate-600"
          >
            <X size={24} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex px-8 py-4 gap-2 bg-white sticky top-0 z-10">
          {[
            { id: 'GENERAL', label: 'General Info', icon: Building2 },
            { id: 'STRUCTURE', label: 'Levels & Units', icon: Store },
            { id: 'STAKEHOLDERS', label: 'Stakeholders', icon: Users },
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-black rounded-2xl transition-all ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 scrollbar-thin">
          
          {activeTab === 'GENERAL' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 px-1">Market Official Name</label>
                  <input 
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Nakasero Central Market"
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 px-1">Primary Market Master (Email)</label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-4 top-4 text-slate-300" size={20} />
                    <input 
                      required
                      type="email"
                      value={formData.masterEmail}
                      onChange={(e) => setFormData({...formData, masterEmail: e.target.value})}
                      placeholder="admin@market.ug"
                      className="w-full p-4 pl-12 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 px-1">City/Territory</label>
                  <select 
                    value={formData.cityId}
                    onChange={(e) => setFormData({...formData, cityId: e.target.value})}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700 appearance-none"
                  >
                    <option value="">Select City</option>
                    {cities.map(city => <option key={city.id} value={city.id}>{city.name}</option>)}
                  </select>
                </div>

                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 px-1">Detailed Description</label>
                  <textarea 
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Provide a brief overview of the market operations and history..."
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700 transition-all resize-none"
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 px-1">Physical Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 text-slate-300" size={20} />
                    <input 
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      placeholder="Plot No, Street, Landmark"
                      className="w-full p-4 pl-12 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700 transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'STRUCTURE' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-slate-900">Floors & Sections Configuration</h3>
                  <button 
                    type="button"
                    onClick={addLevel}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-black hover:bg-indigo-100 transition-all"
                  >
                    <Plus size={16} /> Add Floor
                  </button>
               </div>

               <div className="space-y-4">
                  {formData.levels.map((level: any, i: number) => (
                    <div key={level.id} className="p-6 bg-slate-50 border border-slate-100 rounded-[32px] flex items-center gap-6 group hover:border-indigo-500/20 transition-all">
                       <div className="w-12 h-12 bg-white rounded-2xl border border-slate-100 flex items-center justify-center font-black text-indigo-600 shadow-sm">
                          {level.id}
                       </div>
                       <div className="flex-1 grid grid-cols-2 gap-4">
                          <input 
                            type="text"
                            value={level.name}
                            onChange={(e) => {
                              const updated = [...formData.levels];
                              updated[i].name = e.target.value;
                              setFormData({...formData, levels: updated});
                            }}
                            className="p-3 bg-white border border-slate-100 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <div className="flex items-center gap-2">
                             <input 
                               type="number"
                               value={level.sections}
                               onChange={(e) => {
                                 const updated = [...formData.levels];
                                 updated[i].sections = parseInt(e.target.value);
                                 setFormData({...formData, levels: updated});
                               }}
                               className="w-20 p-3 bg-white border border-slate-100 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                             />
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sections</span>
                          </div>
                       </div>
                       <button 
                         type="button"
                         onClick={() => removeLevel(level.id)}
                         className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                       >
                         <Trash2 size={20} />
                       </button>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {activeTab === 'STAKEHOLDERS' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-slate-900">Stakeholder Matrix</h3>
                  <button 
                    type="button"
                    onClick={addStakeholder}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-black hover:bg-indigo-100 transition-all"
                  >
                    <UserPlus size={16} /> Add Member
                  </button>
               </div>

               <div className="space-y-4">
                  {formData.stakeholders.map((s: any, i: number) => (
                    <div key={i} className="p-6 bg-slate-50 border border-slate-100 rounded-[32px] grid grid-cols-12 gap-4 items-center">
                       <div className="col-span-4">
                          <input 
                            type="text"
                            placeholder="Full Name"
                            value={s.name}
                            onChange={(e) => updateStakeholder(i, 'name', e.target.value)}
                            className="w-full p-3 bg-white border border-slate-100 rounded-xl text-sm font-bold"
                          />
                       </div>
                       <div className="col-span-3">
                          <select 
                            value={s.role}
                            onChange={(e) => updateStakeholder(i, 'role', e.target.value)}
                            className="w-full p-3 bg-white border border-slate-100 rounded-xl text-xs font-bold"
                          >
                            <option value="AUTHORITY">Authority Member</option>
                            <option value="GATE_COUNTER">Gate Staff</option>
                            <option value="STOCK_COUNTER">Stock Staff</option>
                            <option value="CCTV_MONITOR">CCTV Monitor</option>
                            <option value="SECURITY">Security Staff</option>
                            <option value="VENDOR">Vendor Rep</option>
                          </select>
                       </div>
                       <div className="col-span-3">
                          <select 
                            value={s.assignment}
                            onChange={(e) => updateStakeholder(i, 'assignment', e.target.value)}
                            className="w-full p-3 bg-white border border-slate-100 rounded-xl text-xs font-bold"
                          >
                            <option value="MARKET_AUTHORITY">Market Auth</option>
                            <option value="GOVT">Govt Appointed</option>
                          </select>
                       </div>
                       <div className="col-span-2 flex justify-end">
                          <button 
                            type="button"
                            onClick={() => {
                              const updated = [...formData.stakeholders];
                              updated.splice(i, 1);
                              setFormData({...formData, stakeholders: updated});
                            }}
                            className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={20} />
                          </button>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          )}

        </form>

        {/* Footer */}
        <div className="p-8 border-t border-slate-100 bg-white flex items-center justify-between">
          <button 
            type="button"
            onClick={onCancel}
            className="px-8 py-4 text-sm font-black text-slate-500 hover:text-slate-900 transition-colors"
          >
            Discard Changes
          </button>
          <button 
            onClick={handleSubmit}
            className="flex items-center gap-3 px-10 py-4 bg-slate-900 text-white rounded-[24px] font-black text-sm hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all active:scale-95"
          >
            <Save size={20} />
            {initialData ? 'Update Market' : 'Create Market Registry'}
          </button>
        </div>

      </div>
    </div>
  );
};
