import React from 'react';
import { Monitor, Camera, Grid, Play, Shield, Activity } from 'lucide-react';

export const CCTVMonitor: React.FC = () => {
  const feeds = [
    { id: 1, name: 'Main Entry Gate A', status: 'Live', location: 'Level 0' },
    { id: 2, name: 'Vendor Hall South', status: 'Live', location: 'Level 1' },
    { id: 3, name: 'Loading Dock 4', status: 'Live', location: 'Basement' },
    { id: 4, name: 'Parking Lot East', status: 'Live', location: 'Exterior' },
    { id: 5, name: 'Cold Storage Wing', status: 'Idle', location: 'Level 0' },
    { id: 6, name: 'Management Office Hall', status: 'Live', location: 'Level 2' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">CCTV Command Center</h1>
          <p className="text-slate-500 font-medium">Real-time surveillance monitoring across all market sectors.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors">
            <Grid size={20} />
            Layout
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg active:scale-95">
            <Camera size={20} />
            Capture Snapshot
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {feeds.map((feed) => (
          <div key={feed.id} className="group relative bg-slate-900 rounded-2xl overflow-hidden aspect-video border-2 border-slate-800 hover:border-indigo-500/50 transition-all shadow-xl">
            {/* Feed Overlay */}
            <div className="absolute top-4 left-4 flex items-center gap-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded-lg z-10">
              <div className={`w-2 h-2 rounded-full ${feed.status === 'Live' ? 'bg-red-500 animate-pulse' : 'bg-slate-500'}`} />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">{feed.status}</span>
            </div>
            
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg backdrop-blur-sm">
                <Play size={16} />
              </button>
              <button className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg backdrop-blur-sm">
                <Shield size={16} />
              </button>
            </div>

            {/* Simulated Video Feed UI */}
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-3 opacity-40 group-hover:opacity-100 transition-all transform group-hover:scale-110">
                <Monitor size={48} className="text-slate-600 mx-auto" />
                <div className="text-xs font-mono text-slate-500">FEED_ID: {feed.id < 10 ? `0${feed.id}` : feed.id}_LOC_{feed.location.replace(' ', '_').toUpperCase()}</div>
              </div>
            </div>

            {/* Bottom Info Bar */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
              <div className="text-sm font-bold text-white mb-0.5">{feed.name}</div>
              <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider flex items-center gap-2">
                <Activity size={10} className="text-indigo-400" />
                Signal Strength: 98%
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
            <Shield size={24} />
          </div>
          <div>
            <div className="font-bold text-slate-900">Security Lockdown Protocol</div>
            <div className="text-sm text-slate-500">Initiate emergency perimeter seal for all sectors.</div>
          </div>
        </div>
        <button className="px-6 py-3 bg-red-50 text-red-600 font-black rounded-xl hover:bg-red-100 transition-colors">
          ACTIVATE PROTOCOL
        </button>
      </div>
    </div>
  );
};
