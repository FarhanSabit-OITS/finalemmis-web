import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  UserCheck, 
  Users, 
  Clock, 
  AlertTriangle, 
  Shield, 
  TrendingUp, 
  Fingerprint,
  RefreshCw,
  Search
} from 'lucide-react';
import { ApiService } from '../services/api';

export const IdentityAnalytics: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, anomaliesRes] = await Promise.all([
        ApiService.compliance.getIdentityStats(),
        ApiService.compliance.getIdentityAnomalies()
      ]) as any;
      
      if (statsRes.data.success) setStats(statsRes.data.data);
      if (anomaliesRes.data.success) setAnomalies(anomaliesRes.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      const user = ApiService.auth.getCurrentUser();
      const marketId = user?.role === 'SuperAdmin' ? undefined : (user as any).marketId;
      
      const response = await ApiService.documents.downloadForensicReport(marketId || 'global');
      
      // Handle file download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `IdentityForensicReport-${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Failed to generate report:', err);
      alert('Failed to generate security audit report. Please ensure your session is active.');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Synchronizing Identity Vault...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-slate-900 text-white p-2 rounded-xl">
               <Fingerprint size={24} />
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Identity Intelligence</h1>
          </div>
          <p className="text-slate-500 font-medium">Real-time biometric & cryptographic oversight across the market registry.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchData}
            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold hover:bg-slate-50 transition-all shadow-sm"
          >
            <RefreshCw size={18} /> Refresh Data
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-200 hover:scale-105 active:scale-95 transition-all">
            <Shield size={18} /> Security Protocols
          </button>
        </div>
      </div>

      {/* High Level Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Verified Identities', value: stats?.verifiedProfiles || 0, icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Account Coverage', value: `${Math.round((stats?.activeIdentities / stats?.totalProfiles) * 100) || 0}%`, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Scans (24h)', value: stats?.recentScans24h || 0, icon: Clock, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Identity Risk', value: anomalies.length > 5 ? 'ELEVATED' : 'STABLE', icon: ShieldAlert, color: anomalies.length > 0 ? 'text-amber-600' : 'text-slate-400', bg: anomalies.length > 0 ? 'bg-amber-50' : 'bg-slate-50' },
        ].map((item, i) => (
          <div key={i} className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all">
            <div className={`p-4 ${item.bg} ${item.color} rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform`}>
              <item.icon size={28} />
            </div>
            <div className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">{item.label}</div>
            <div className={`text-4xl font-black ${item.color.replace('text-', 'text-slate-900')}`}>{item.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Anomaly Detection Engine */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 font-black text-xl text-slate-900">
               <AlertTriangle className="text-amber-500" /> 
               Security Anomaly Log
            </div>
            <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-widest">Live Engine</span>
          </div>

          <div className="bg-white rounded-[40px] border border-slate-100 shadow-2xl overflow-hidden min-h-[400px]">
            {anomalies.length > 0 ? (
              <div className="divide-y divide-slate-50">
                {anomalies.map((anomaly, idx) => (
                  <div key={idx} className="p-8 hover:bg-slate-50/50 transition-all group relative">
                    {/* Risk indicator bar */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 rounded-full my-4 scale-y-75 opacity-0 group-hover:opacity-100 transition-all"></div>
                    
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex gap-6 items-start">
                        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center shrink-0 border border-red-100">
                           <ShieldAlert size={32} className="text-red-500" />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-black text-lg text-slate-900">Duplicate Scan Conflict</h3>
                            <span className="px-2 py-0.5 bg-red-600 text-white rounded text-[9px] font-black uppercase">CRITICAL_RISK</span>
                          </div>
                          <p className="text-slate-400 text-sm font-medium mb-3">User ID: <span className="text-slate-700 font-bold font-mono">{anomaly.userId}</span> • MMIS ID: <span className="text-indigo-600 font-bold font-mono text-xs">{anomaly.mmisId || 'UNLINKED_PAYLOAD'}</span></p>
                          
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                               <Clock size={14} className="text-slate-400" />
                               Conflict Gap: {anomaly.timeDifferenceSec}s
                            </div>
                            <div className="text-[10px] font-black uppercase text-indigo-400 tracking-widest italic animate-pulse">
                               Identity Collision Detected
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-black shadow-lg hover:bg-red-600 transition-colors">
                          REVOKE TOKEN
                        </button>
                        <button className="p-3 bg-slate-50 border border-slate-100 text-slate-400 rounded-2xl hover:text-slate-600 hover:bg-slate-100 transition-all">
                          <Search size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-32 flex flex-col items-center justify-center text-center space-y-6 bg-slate-50/20">
                <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500 shadow-inner">
                   <Shield size={48} />
                </div>
                <div>
                   <h3 className="text-xl font-black text-slate-900">Registry Secure</h3>
                   <p className="text-slate-500 max-w-xs mx-auto text-sm">No identity collisions or duplicate scans detected in the last 24-hour cycle.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar / Distribution */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 font-black text-xl text-slate-900">
             <TrendingUp className="text-indigo-500" /> 
             Vault Distribution
          </div>
          
          <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl p-8 space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                 <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Verified Vault</span>
                 <span className="text-sm font-black text-indigo-600">{stats?.verifiedProfiles || 0} Assets</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  <div 
                    className="h-full bg-indigo-600 rounded-full shadow-[0_0_12px_rgba(79,70,229,0.4)]" 
                    style={{ width: `${(stats?.verifiedProfiles / stats?.totalProfiles) * 100}%` }}
                  ></div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end">
                 <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Registry Pending</span>
                 <span className="text-sm font-black text-slate-400">{stats?.unverifiedProfiles || 0} Assets</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  <div 
                    className="h-full bg-slate-300 rounded-full" 
                    style={{ width: `${(stats?.unverifiedProfiles / stats?.totalProfiles) * 100}%` }}
                  ></div>
              </div>
            </div>

            <div className="pt-8 border-t border-slate-50">
               <div className="bg-slate-50 p-6 rounded-3xl space-y-4">
                  <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Cryptographic Status</h4>
                  <div className="flex items-center gap-3">
                     <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                     <span className="text-xs font-bold text-slate-700">AES-256 GCM ROTATION ACTIVE</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                     <span className="text-xs font-bold text-slate-700">NODE_SYMMETRY: VERIFIED</span>
                  </div>
               </div>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[40px] text-white space-y-4 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-xl"></div>
             <div className="flex items-center gap-3 relative z-10">
                <Users size={24} className="text-indigo-400" />
                <h4 className="font-black text-lg">Identity Audit Export</h4>
             </div>
             <p className="text-slate-400 text-sm leading-relaxed relative z-10">
                Generate a forensics-ready PDF report of all identity verification handshakes and conflicts for the reporting period.
             </p>
              <button 
                onClick={handleGenerateReport}
                disabled={loading}
                className="w-full py-4 bg-white text-slate-900 rounded-2xl font-black text-sm tracking-tight hover:bg-indigo-50 active:scale-[0.98] transition-all relative z-10 disabled:opacity-50"
              >
                {loading ? 'Generating...' : 'Generate Secure Audit PDF'}
              </button>
          </div>
        </div>
      </div>
    </div>
  );
};
