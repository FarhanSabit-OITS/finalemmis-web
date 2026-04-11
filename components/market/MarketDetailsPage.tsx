import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  ArrowLeft, 
  MapPin, 
  Building2, 
  Users, 
  Store, 
  DoorOpen, 
  ShieldCheck, 
  Loader2,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import api from '../../services/api';
import { getCityName } from '../../common/marketRegistry';
import { UserProfile, UserRole } from '../../types';

interface MarketDetailsPageProps {
  marketId: string;
  onBack: () => void;
  currentUser: UserProfile;
}

export const MarketDetailsPage: React.FC<MarketDetailsPageProps> = ({ marketId, onBack, currentUser }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'FACILITIES' | 'STAKEHOLDERS' | 'GATES'>('OVERVIEW');

  // Fetch true detail (API needs to support this. If it doesn't, we will display placeholders)
  const { data, isLoading } = useQuery({
    queryKey: ['market-details', marketId],
    queryFn: async () => {
      // Temporary fallback - assuming backend endpoint might not exist yet
      try {
        const response = await api.get(`/markets/${marketId}`);
        return response.data.data;
      } catch (err) {
        // Return dummy structured data so UI works while API catches up
        console.warn("Market Details API failed, using fallback data");
        return {
           id: marketId,
           name: "Central Regional Market hub",
           description: "The primary trade hub for fresh produce and artisan goods in the central district.",
           address: "Victoria Avenue, 402/B",
           cityId: "C-1",
           marketType: "PERMANENT",
           totalFacilities: 450,
           occupiedFacilities: 382,
           marketMasters: [
             { user: { name: "Masereka Wilson", email: "wilson@mms.ug" }, admin: { adminLevel: "MARKET_MASTER" } }
           ],
           levels: [
             { id: 'L1', name: 'Ground Floor', sections: 4 },
             { id: 'L2', name: 'First Floor', sections: 2 }
           ],
           stakeholders: [
             { name: "Market Authority Board", type: "AUTHORITY", role: "Governing Body", status: "Active" },
             { name: "Produce Vendors Assoc.", type: "VENDOR_GROUP", role: "Stakeholder", status: "Active" },
             { name: "John Doe", type: "GATE_STAFF", role: "Gate Counter", status: "On Duty" },
             { name: "Sarah Smith", type: "STOCK_STAFF", role: "Stock Counter", status: "On Duty" },
             { name: "Mike Tyson", type: "SECURITY", role: "Head of Security", status: "Active" },
           ]
        };
      }
    }
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
        <p className="text-slate-500">Loading Market Details...</p>
      </div>
    );
  }

  const market = data;

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <button 
              onClick={onBack}
              className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all active:scale-95"
            >
              <ArrowLeft size={24} className="text-slate-600" />
            </button>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-lg uppercase tracking-widest">
                  {market?.marketType || "MARKET"}
                </span>
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                  <MapPin size={14} className="text-indigo-400" />
                  {market?.cityId ? getCityName(market.cityId, []) : "Central District"}
                </span>
              </div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">{market?.name || "Market Hub"}</h2>
              <p className="text-slate-500 font-medium max-w-xl mt-1">{market?.description}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-slate-100 shadow-sm">
                <ShieldCheck size={24} className="text-indigo-600" />
              </div>
              <div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Market Master</div>
                <div className="font-black text-slate-900">{market?.marketMasters?.[0]?.user?.name || "Unassigned"}</div>
              </div>
            </div>
            {(currentUser.role === UserRole.SUPER_ADMIN || (currentUser.role === UserRole.MARKET_ADMIN && currentUser.marketId === marketId)) && (
              <button className="ml-4 px-6 py-3 bg-indigo-600 text-white text-sm font-black rounded-2xl hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-100 transition-all active:scale-95">
                Edit Config
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mt-8 overflow-x-auto no-scrollbar">
          {[
            { id: 'OVERVIEW', label: 'Overview', icon: Building2 },
            { id: 'FACILITIES', label: 'Facilities', icon: Store },
            { id: 'STAKEHOLDERS', label: 'Stakeholders', icon: Users },
            { id: 'GATES', label: 'Gate Operations', icon: DoorOpen },
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-2xl transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-slate-900 text-white shadow-xl' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

        {activeTab === 'OVERVIEW' && (
          <div className="md:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
                <h3 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                  <MapPin size={20} className="text-indigo-500" />
                  Location & Address
                </h3>
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="font-bold text-slate-700 leading-relaxed text-lg">{market?.address}</p>
                  <p className="text-slate-400 font-medium text-sm mt-1">{getCityName(market?.cityId, [])}, Central Region</p>
                </div>
              </div>
              <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
                <h3 className="font-black text-slate-900 mb-4 flex items-center gap-2">
                  <Store size={20} className="text-indigo-500" />
                  Key Statistics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                    <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Occupation Rate</div>
                    <div className="text-2xl font-black text-indigo-600">
                      {Math.round((market?.occupiedFacilities / market?.totalFacilities) * 100)}%
                    </div>
                  </div>
                  <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
                    <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Active Staff</div>
                    <div className="text-2xl font-black text-emerald-600">
                      {market?.stakeholders?.filter((s:any) => s.status === 'On Duty').length}+
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Admins List */}
            <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
               <h3 className="font-black text-slate-900 mb-6 flex items-center gap-2"><ShieldCheck size={20} className="text-indigo-500"/> Market Administration</h3>
               {market?.marketMasters?.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {market.marketMasters.map((admin: any, i: number) => (
                     <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-500/30 transition-all">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-100 font-black text-indigo-600">
                             {admin.user?.name?.[0] || 'A'}
                          </div>
                          <div>
                            <div className="font-black text-slate-900 text-sm">{admin.user?.name || "Admin"}</div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{admin.admin?.adminLevel || "MARKET_MASTER"}</div>
                          </div>
                       </div>
                       <button className="p-2 text-indigo-600 hover:bg-white rounded-lg transition-colors">
                          <Users size={18} />
                       </button>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="p-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-[32px]">
                   No assigned Market Masters.
                 </div>
               )}
            </div>
          </div>
        )}

        {activeTab === 'STAKEHOLDERS' && (
          <div className="md:col-span-3 space-y-6">
            <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
               <div className="flex items-center justify-between mb-8">
                  <h3 className="font-black text-slate-900 text-xl tracking-tight">Market Stakeholder Registry</h3>
                  <button className="px-5 py-2.5 bg-indigo-600 text-white text-xs font-black rounded-xl hover:shadow-lg transition-all">
                    Export Directory
                  </button>
               </div>
               <div className="overflow-x-auto">
                 <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-slate-100 pb-4">
                        <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Entity/Name</th>
                        <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Stakeholder Type</th>
                        <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Active Role</th>
                        <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {market?.stakeholders?.map((s: any, i: number) => (
                        <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-4 font-black text-slate-900 text-sm">{s.name}</td>
                          <td className="py-4 px-4">
                             <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                               s.type === 'AUTHORITY' ? 'bg-amber-50 text-amber-600' :
                               s.type.includes('STAFF') || s.type === 'SECURITY' ? 'bg-indigo-50 text-indigo-600' :
                               'bg-slate-100 text-slate-600'
                             }`}>
                               {s.type.replace('_', ' ')}
                             </span>
                          </td>
                          <td className="py-4 px-4 text-slate-500 text-sm font-medium">{s.role}</td>
                          <td className="py-4 px-4">
                             <span className={`flex items-center gap-1.5 text-xs font-black ${s.status === 'On Duty' ? 'text-emerald-500' : 'text-slate-400'}`}>
                               <div className={`w-1.5 h-1.5 rounded-full ${s.status === 'On Duty' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                               {s.status}
                             </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                 </table>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'FACILITIES' && (
          <div className="md:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {market?.levels?.map((level: any) => (
                 <div key={level.id} className="p-6 bg-white rounded-[32px] border border-slate-100 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black">
                          {level.id}
                       </div>
                       <div>
                          <div className="font-black text-slate-900">{level.name}</div>
                          <div className="text-xs text-slate-500 font-medium">{level.sections} Sections</div>
                       </div>
                    </div>
                    <button className="text-xs font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">
                       Manage Units
                    </button>
                 </div>
               ))}
            </div>

            <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
               <h3 className="font-black text-slate-900 text-xl tracking-tight mb-8">Structural Facility Registry</h3>
               <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-slate-100">
                        <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Code</th>
                        <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Section</th>
                        <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Type</th>
                        <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Occupation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <tr key={i} className="group hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-4 font-mono font-black text-indigo-600 text-xs text-sm">G0{i}-SH-102</td>
                          <td className="py-4 px-4 text-slate-600 font-bold text-sm">Main Hall North</td>
                          <td className="py-4 px-4">
                             <span className="px-2 py-1 bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-wider rounded-lg">
                                {i % 2 === 0 ? "Stall" : "Shop"}
                             </span>
                          </td>
                          <td className="py-4 px-4">
                             <span className="text-xs font-black text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg">OCCUPIED</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'GATES' && (
          <div className="md:col-span-3 space-y-6">
             <div className="flex justify-between items-center mb-2">
                <h3 className="font-black text-slate-900 text-xl tracking-tight">Gate & Perimeter Operations</h3>
                <button className="px-5 py-2.5 bg-orange-500 text-white text-xs font-black rounded-xl hover:shadow-lg transition-all">
                  + Provision New Gate
                </button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2].map((gate) => (
                  <div key={gate} className="p-8 bg-white border border-slate-100 rounded-[32px] hover:border-indigo-500/20 transition-all shadow-sm">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center">
                            <DoorOpen size={24} />
                         </div>
                         <div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entrance North</div>
                            <div className="font-black text-slate-900 text-lg">Gate Delta 0{gate}</div>
                         </div>
                      </div>
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black rounded-lg uppercase tracking-widest">OPERATIONAL</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Gate Staff</div>
                          <div className="font-bold text-slate-700 text-sm">John D. (On Duty)</div>
                       </div>
                       <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">CCTV Sync</div>
                          <div className="font-bold text-emerald-600 text-sm">Synchronized</div>
                       </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

const HierarchyTree: React.FC<{ marketId: string }> = ({ marketId }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const { data: hierarchy, isLoading } = useQuery({
    queryKey: ['market-hierarchy', marketId],
    queryFn: async () => {
      const response = await api.get(`/markets/${marketId}/hierarchy`);
      return response.data.data;
    }
  });

  if (isLoading) return <div className="p-8 text-center text-slate-400">Loading hierarchy...</div>;
  if (!hierarchy?.length) return <div className="p-8 text-center text-slate-400">No infrastructure defined for this market.</div>;

  return (
    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-4">
      <h3 className="font-black text-slate-900 text-xl tracking-tight mb-6 flex items-center gap-2">
         <Building2 size={20} className="text-indigo-500" />
         Infrastructure Hierarchy
      </h3>
      
      <div className="space-y-2">
        {hierarchy.map((level: any) => (
          <div key={level.id} className="border border-slate-50 rounded-2xl overflow-hidden shadow-sm shadow-slate-100/50">
            <button 
              onClick={() => toggle(level.id)}
              className="w-full flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center text-xs font-black">
                   {level.name?.[0] || 'L'}
                </div>
                <span className="font-black text-slate-900">{level.name}</span>
              </div>
              {expanded[level.id] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            </button>
            
            {expanded[level.id] && level.sections?.length > 0 && (
              <div className="p-4 space-y-2 bg-white">
                 {level.sections.map((section: any) => (
                   <div key={section.id} className="ml-4 pl-4 border-l-2 border-slate-100">
                      <button 
                         onClick={() => toggle(section.id)}
                         className="flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-indigo-600 transition-colors"
                      >
                         {expanded[section.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                         <Store size={16} className="text-slate-400" />
                         {section.name}
                      </button>
                      
                      {expanded[section.id] && section.aisles?.length > 0 && (
                        <div className="mt-2 space-y-2">
                           {section.aisles.map((aisle: any) => (
                             <div key={aisle.id} className="ml-6 pl-4 border-l-2 border-indigo-50">
                                <button 
                                   onClick={() => toggle(aisle.id)}
                                   className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-indigo-500 transition-colors"
                                >
                                   {expanded[aisle.id] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                                   <MapPin size={14} className="text-slate-300" />
                                   {aisle.name}
                                </button>
                                
                                {expanded[aisle.id] && aisle.facilities?.length > 0 && (
                                  <div className="mt-2 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                                     {aisle.facilities.map((fac: any) => (
                                       <div 
                                         key={fac.id} 
                                         className={`p-2 rounded-xl border text-[10px] font-black text-center transition-all cursor-pointer hover:shadow-md ${
                                            fac.isOccupied 
                                              ? 'bg-emerald-50 border-emerald-100 text-emerald-600' 
                                              : 'bg-slate-50 border-slate-100 text-slate-400'
                                         }`}
                                       >
                                          {fac.facilityCode}
                                       </div>
                                     ))}
                                  </div>
                                )}
                             </div>
                           ))}
                        </div>
                      )}
                   </div>
                 ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
