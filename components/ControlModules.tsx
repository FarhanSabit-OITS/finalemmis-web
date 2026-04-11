import React from 'react';
import { 
  ClipboardList, 
  QrCode, 
  FileSearch, 
  Package, 
  ArrowRightLeft, 
  AlertCircle, 
  Clock,
  CheckCircle2,
  TrendingUp,
  Download,
  Loader2,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { ApiService } from '../services/api';

interface ControlModulesProps {
  type: 'STOCK' | 'TOKEN' | 'REQUEST';
}

export const ControlModules: React.FC<ControlModulesProps> = ({ type }) => {
  const config = {
    STOCK: {
      title: 'Global Stock Control',
      subtitle: 'Inventory tracking and logistics oversight across all market facilities.',
      icon: Package,
      accent: 'bg-emerald-50 text-emerald-600',
      stats: [
        { label: 'Total Items', value: '42.5k' },
        { label: 'Low Stock Alerts', value: '18', warning: true },
        { label: 'In Transit', value: '12', info: true },
      ]
    },
    TOKEN: {
      title: 'Market Token Management',
      subtitle: 'Verified identity and gate access token issuance system.',
      icon: QrCode,
      accent: 'bg-amber-50 text-amber-600',
      stats: [
        { label: 'Active Tokens', value: '1,284' },
        { label: 'Expiring Soon', value: '45', warning: true },
        { label: 'Validator Nodes', value: '12', info: true },
      ]
    },
    REQUEST: {
      title: 'Admin Request Panel',
      subtitle: 'Centralized queue for all vendor and staff operational requests.',
      icon: FileSearch,
      accent: 'bg-indigo-50 text-indigo-600',
      stats: [
        { label: 'Pending', value: '29' },
        { label: 'Urgent', value: '04', warning: true },
        { label: 'Resolved Today', value: '156', info: true },
      ]
    }
  }[type];

  const [isLoading, setIsLoading] = React.useState(false);
  const [data, setData] = React.useState<any[]>([]);
  const [stats, setStats] = React.useState(config.stats);

  React.useEffect(() => {
     const loadRequests = async () => {
        if (type !== 'REQUEST') return;
        try {
           setIsLoading(true);
           const res = await ApiService.adminOnboarding.getRequests() as any;
           if (res.data.success) {
              const requests = res.data.data;
              setData(requests);
              
              // Update stats dynamically based on real counts
              setStats([
                 { label: 'Pending', value: requests.filter((r: any) => r.status === 'PENDING').length.toString() },
                 { label: 'Urgent', value: requests.filter((r: any) => r.priority === 'HIGH').length.toString(), warning: true },
                 { label: 'Resolved Today', value: (config.stats[2].value), info: true },
              ]);
           }
        } catch (err) {
           console.error("Failed to load requests:", err);
        } finally {
           setIsLoading(false);
        }
     };
     loadRequests();
  }, [type]);

  const Icon = config.icon;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className={`p-5 ${config.accent} rounded-3xl shadow-sm`}>
            <Icon size={40} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{config.title}</h1>
            <p className="text-slate-500 font-medium">{config.subtitle}</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-sm hover:scale-105 active:scale-95 transition-all shadow-xl">
          <Download size={18} />
          Export Reports
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <div className="text-slate-500 text-sm font-bold mb-1">{stat.label}</div>
              <div className={`text-3xl font-black ${stat.warning ? 'text-red-600' : stat.info ? 'text-indigo-600' : 'text-slate-900'}`}>{stat.value}</div>
            </div>
            <div className={`p-3 rounded-2xl ${stat.warning ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-400'}`}>
              <TrendingUp size={20} />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
          <h2 className="text-xl font-black text-slate-900">Recent Operational History</h2>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-white border border-slate-100 rounded-lg text-xs font-bold text-slate-400">All Status</span>
            <span className="px-3 py-1 bg-white border border-slate-100 rounded-lg text-xs font-bold text-slate-400">Past 24h</span>
          </div>
        </div>

        {isLoading ? (
          <div className="p-20 text-center">
             <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto mb-4" />
             <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Fetching Request Queue...</p>
          </div>
        ) : data.length > 0 ? (
          <div className="overflow-x-auto">
             <table className="w-full text-left">
                <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                   <tr>
                      <th className="px-8 py-4">Request Subject</th>
                      <th className="px-8 py-4">Type</th>
                      <th className="px-8 py-4">Origin</th>
                      <th className="px-8 py-4">Status</th>
                      <th className="px-8 py-4 text-right">Action</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                   {data.map((req: any) => (
                      <tr key={req.id} className="hover:bg-slate-50/50 transition-colors group">
                         <td className="px-8 py-5">
                            <div className="font-bold text-slate-900">{req.subject || 'Vendor Onboarding'}</div>
                            <div className="text-xs text-slate-400">{new Date(req.createdAt).toLocaleDateString()}</div>
                         </td>
                         <td className="px-8 py-5">
                            <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-black uppercase">
                               {req.type}
                            </span>
                         </td>
                         <td className="px-8 py-5 text-slate-500 font-medium">
                            {req.marketName || 'Global'}
                         </td>
                         <td className="px-8 py-5">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase ${
                               req.status === 'PENDING' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                            }`}>
                               {req.status}
                            </span>
                         </td>
                         <td className="px-8 py-5 text-right">
                            <button className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all group-hover:translate-x-1">
                               <ChevronRight size={18} />
                            </button>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
        ) : (
          <div className="p-12 text-center space-y-4">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
               <Clock size={40} />
            </div>
            <div className="space-y-1">
               <div className="font-bold text-slate-900">No Pending Requests</div>
               <div className="text-sm text-slate-500 max-w-sm mx-auto">All operational tasks have been cleared. New requests will appear here as they are submitted.</div>
            </div>
            <button className="px-6 py-2 border-2 border-slate-100 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-colors">
              Refresh Data
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-indigo-600 rounded-3xl text-white space-y-4 shadow-lg shadow-indigo-200">
          <div className="flex items-center gap-3">
             <AlertCircle size={24} />
             <div className="font-black tracking-tight text-lg">System Intelligence</div>
          </div>
          <p className="text-indigo-100 text-sm leading-relaxed">
            AI-driven predictive analysis shows a potential 15% increase in {type.toLowerCase()} traffic over the next 48 hours. Ensure staff alerts are active.
          </p>
          <button className="w-full py-3 bg-white text-indigo-600 rounded-2xl font-black text-sm shadow-sm hover:bg-indigo-50 transition-colors">
            View Predictions
          </button>
        </div>
        <div className="p-6 bg-slate-900 rounded-3xl text-white space-y-4 shadow-xl">
           <div className="flex items-center gap-3">
              <CheckCircle2 size={24} className="text-emerald-400" />
              <div className="font-black tracking-tight text-lg">Protocol Verification</div>
           </div>
           <p className="text-slate-400 text-sm leading-relaxed">
             All node synchronization hashes match regional authority standards for {type.toLowerCase()} operations. Last verified 12m ago.
           </p>
           <button className="w-full py-3 bg-slate-800 text-slate-200 rounded-2xl font-black text-sm hover:bg-slate-700 transition-colors">
             Audit History
           </button>
        </div>
      </div>
    </div>
  );
};
