import React, { useState, useEffect } from 'react';
import { Camera, Zap, Users, UserCircle, CheckCircle, XCircle, AlertTriangle, MapPin, Plus, Loader2 } from 'lucide-react';
import { UserRole } from '../types';
import { ApiService } from '../services/api';

interface Asset {
  id: string;
  name: string;
  type: string;
  status: string;
  location: string;
  streamUrl?: string;
  lastMaintenance?: string;
  load?: number; // For power assets
  marketId: string;
}

interface AssetManagementModuleProps {
  userRole?: UserRole;
  marketId?: string;
}

export const AssetManagementModule: React.FC<AssetManagementModuleProps> = ({ userRole, marketId }) => {
  const [activeTab, setActiveTab] = useState<'CCTV' | 'POWER' | 'STAFF'>('CCTV');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isSuperAdmin = userRole === UserRole.SUPER_ADMIN;

  useEffect(() => {
    const fetchAssets = async () => {
      if (!marketId && !isSuperAdmin) return;
      
      setLoading(true);
      try {
        const response = await ApiService.assets.getMarketAssets(marketId || 'ALL');
        setAssets(response.data.data);
      } catch (err: any) {
        setError('Failed to fetch assets');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssets();
  }, [marketId, isSuperAdmin]);

  const filteredCCTV = assets.filter(a => a.type === 'CCTV');
  const filteredPower = assets.filter(a => a.type === 'POWER');
  
  // Staff still using dummy data for now or fetch if endpoint added
  const filteredStaff = []; 

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <Loader2 className="animate-spin mb-4" size={48} />
        <p>Loading market infrastructure...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Infrastructure & Assets</h2>
          <p className="text-slate-500 text-sm">
             {isSuperAdmin ? 'Global Infrastructure Overview' : 'Local Market Assets & Surveillance'}
          </p>
        </div>
        
        <div className="bg-slate-100 p-1 rounded-lg flex gap-1">
            {(['CCTV', 'POWER', 'STAFF'] as const).map(tab => (
              <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition flex items-center gap-2 ${activeTab === tab ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-indigo-500'}`}
              >
                  {tab === 'CCTV' && <Camera size={14} />}
                  {tab === 'POWER' && <Zap size={14} />}
                  {tab === 'STAFF' && <Users size={14} />}
                  {tab}
              </button>
            ))}
        </div>
      </div>

      {activeTab === 'CCTV' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCCTV.map(cam => (
                <div key={cam.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm group hover:shadow-md transition-all">
                    <div className="aspect-video bg-black relative flex items-center justify-center">
                        {cam.status === 'OFFLINE' ? (
                            <div className="text-center">
                                <AlertTriangle className="text-red-500 mx-auto mb-2" size={32} />
                                <span className="text-red-500 font-mono text-xs uppercase tracking-widest">No Signal</span>
                            </div>
                        ) : (
                            <div className="w-full h-full relative">
                              {/* If streamUrl exists and is a real stream (e.g. HLS/WebRTC), we'd use a player here */}
                              {/* For now, we show a dynamic placeholder or the stream URL if it's an image/simple video */}
                              <img 
                                src={cam.streamUrl || `https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=400&h=225&sig=${cam.id}`} 
                                alt="Live Feed" 
                                className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                              />
                              <div className="absolute top-3 left-3 px-2 py-0.5 bg-red-600/90 text-white text-[10px] font-bold rounded-sm flex items-center gap-1.5 uppercase tracking-tighter">
                                  <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div> Live
                              </div>
                              <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                                <p className="text-white text-[10px] font-mono opacity-80">{new Date().toISOString()}</p>
                              </div>
                            </div>
                        )}
                    </div>
                    <div className="p-4 border-t border-slate-100">
                        <div className="flex justify-between items-start">
                             <div>
                                <h4 className="font-bold text-slate-800 text-sm">{cam.name}</h4>
                                <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-0.5">
                                  <MapPin size={10} /> {cam.location}
                                </div>
                             </div>
                             <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                 cam.status === 'ONLINE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                             }`}>{cam.status}</span>
                        </div>
                    </div>
                </div>
            ))}
            <button className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-8 text-slate-400 hover:border-indigo-300 hover:text-indigo-500 hover:bg-indigo-50/30 transition-all cursor-pointer">
                <div className="p-3 bg-white rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform">
                  <Plus size={24} />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider">Register New Camera</span>
            </button>
        </div>
      )}

      {/* Power and Staff sections would follow similar logic, fetching from the same asset endpoint with type filters */}
      {activeTab === 'POWER' && (
        <div className="grid grid-cols-1 gap-4">
          {filteredPower.length === 0 ? (
            <div className="py-20 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
              <Zap size={32} className="mx-auto mb-2 opacity-20" />
              <p>No power monitoring assets configured for this market.</p>
            </div>
          ) : filteredPower.map(zone => (
            <div key={zone.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-indigo-200 transition-colors">
                <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${zone.status === 'STABLE' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                        <Zap size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-800">{zone.name}</h4>
                        <p className="text-[10px] text-slate-500 font-mono tracking-tight uppercase">{zone.id}</p>
                    </div>
                </div>
                
                <div className="flex-1 max-w-xs mx-10">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1.5 uppercase">
                        <span>Load Distribution</span>
                        <span>{zone.load || 0}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            (zone.load || 0) > 85 ? 'bg-rose-500' : (zone.load || 0) > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`} 
                          style={{ width: `${zone.load || 0}%` }}
                        ></div>
                    </div>
                </div>

                <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        zone.status === 'STABLE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                        {zone.status}
                    </span>
                    <button className="block text-[10px] font-bold text-indigo-600 mt-2 hover:text-indigo-800 transition-colors uppercase tracking-tight">Analytics</button>
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};