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
  Loader2 
} from 'lucide-react';
import api from '../../services/api';
import { getCityName } from '../../common/marketRegistry';

interface MarketDetailsPageProps {
  marketId: string;
  onBack: () => void;
}

export const MarketDetailsPage: React.FC<MarketDetailsPageProps> = ({ marketId, onBack }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'FACILITIES' | 'GATES'>('OVERVIEW');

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
           name: "Loading...",
           cityId: "C-1",
           marketType: "PERMANENT",
           totalFacilities: 0,
           occupiedFacilities: 0,
           gates: [],
           marketMasters: [],
           levels: []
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
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} className="text-slate-600" />
            </button>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded uppercase">
                  {market?.marketType || "MARKET"}
                </span>
                <span className="flex items-center gap-1 text-sm text-slate-500">
                  <MapPin size={14} />
                  {market?.cityId ? getCityName(market.cityId, []) : "Unknown City"}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900">{market?.name || "Market Hub"}</h2>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-slate-900 text-white text-sm font-bold rounded-lg hover:bg-slate-800 transition">
              Edit Market Config
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b mt-6">
          <button 
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'OVERVIEW' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Overview & Stats
          </button>
          <button 
            onClick={() => setActiveTab('FACILITIES')}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'FACILITIES' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Shops & Facilities
          </button>
          <button 
            onClick={() => setActiveTab('GATES')}
            className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'GATES' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Gates & Staff
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {activeTab === 'OVERVIEW' && (
          <>
            {/* KPI Cards */}
            <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-4 gap-4">
               <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <div className="text-slate-500 mb-2 flex items-center gap-2"><Store size={18}/> Total Shops</div>
                  <div className="text-2xl font-black">{market?.totalFacilities || 0}</div>
               </div>
               <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <div className="text-slate-500 mb-2 flex items-center gap-2"><Store size={18} className="text-emerald-500"/> Occupied</div>
                  <div className="text-2xl font-black text-emerald-600">{market?.occupiedFacilities || 0}</div>
               </div>
               <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <div className="text-slate-500 mb-2 flex items-center gap-2"><Building2 size={18}/> Floors/Levels</div>
                  <div className="text-2xl font-black">{market?.levels?.length || 0}</div>
               </div>
               <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <div className="text-slate-500 mb-2 flex items-center gap-2"><Users size={18}/> Admins</div>
                  <div className="text-2xl font-black">{market?.marketMasters?.length || 0}</div>
               </div>
            </div>

            {/* Admins List */}
            <div className="md:col-span-2 bg-white p-6 rounded-xl border border-slate-200">
               <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><ShieldCheck size={20} className="text-indigo-500"/> Market Administration</h3>
               {market?.marketMasters?.length > 0 ? (
                 <div className="space-y-3">
                   {market.marketMasters.map((admin: any, i: number) => (
                     <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                       <div>
                         <div className="font-bold">{admin.user?.email || "Admin"}</div>
                         <div className="text-xs text-slate-500 uppercase">{admin.admin?.adminLevel || "MARKET_MASTER"}</div>
                       </div>
                       <button className="text-sm font-bold text-blue-600">Contact</button>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="p-8 text-center text-slate-500 border border-dashed rounded-xl">
                   No assigned Market Masters. Invite one to manage this hub.
                 </div>
               )}
            </div>
            
            <div className="md:col-span-1 bg-white p-6 rounded-xl border border-slate-200">
               <h3 className="font-bold text-lg mb-4">Asset Status</h3>
               <div className="space-y-4">
                 <div className="flex justify-between items-center text-sm">
                   <span className="text-slate-600">Active Facilities</span>
                   <span className="font-bold text-emerald-600">98%</span>
                 </div>
                 <div className="w-full bg-slate-100 rounded-full h-2">
                   <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '98%' }}></div>
                 </div>
                 
                 <div className="flex justify-between items-center text-sm mt-4">
                   <span className="text-slate-600">Rent Compliance</span>
                   <span className="font-bold text-blue-600">82%</span>
                 </div>
                 <div className="w-full bg-slate-100 rounded-full h-2">
                   <div className="bg-blue-500 h-2 rounded-full" style={{ width: '82%' }}></div>
                 </div>
               </div>
            </div>
          </>
        )}

        {activeTab === 'GATES' && (
          <div className="md:col-span-3 bg-white p-6 rounded-xl border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg flex items-center gap-2"><DoorOpen size={20} className="text-orange-500"/> Gate & Operations Management</h3>
              <button className="px-4 py-2 bg-indigo-50 text-indigo-700 text-sm font-bold rounded-lg hover:bg-indigo-100">
                + Create New Gate
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Dummy Gate Data for now, wire up with real API soon */}
              {[1, 2].map((gate) => (
                <div key={gate} className="p-4 border rounded-xl hover:border-slate-300 transition">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Main Entrance {gate}</div>
                      <div className="font-bold text-slate-900">Gate 0{gate}-N</div>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-bold rounded">OPERATIONAL</span>
                  </div>
                  
                  <div className="text-sm font-bold text-slate-700 mb-2">Assigned Staff</div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center bg-slate-50 p-2 rounded text-sm">
                      <span className="text-slate-600">Gate Counter</span>
                      <button className="text-blue-600 font-bold text-xs uppercase">+ Assign</button>
                    </div>
                    <div className="flex justify-between items-center bg-slate-50 p-2 rounded text-sm">
                      <span className="text-slate-600">Stock Inspector</span>
                      <button className="text-blue-600 font-bold text-xs uppercase">+ Assign</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {activeTab === 'FACILITIES' && (
          <div className="md:col-span-3 bg-white p-6 rounded-xl border border-slate-200 text-center py-12">
            <Store size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-700 mb-2">Facility Registry</h3>
            <p className="text-slate-500 max-w-md mx-auto mb-6">
              View and manage structural hierarchy: Levels, Sections, Aisles, and individual Shops & Stalls.
            </p>
            <button className="px-6 py-2 bg-slate-900 text-white rounded-lg font-bold text-sm">
              Open Facilities Manager
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
