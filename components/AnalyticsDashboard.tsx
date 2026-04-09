import React, { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, Users, Building2, ShieldCheck, AlertTriangle,
  FileText, Download, RefreshCw, DollarSign, CheckCircle2, XCircle,
  Clock, Loader2, PieChart, ArrowUpRight
} from 'lucide-react';

interface AnalyticsStats {
  occupancy: { total: number; occupied: number; vacant: number; rate: number };
  vendors:   { total: number; kycVerified: number; kycPending: number; delinquent: number; compliant: number };
  revenue:   { totalCollected: number };
}

interface AnalyticsDashboardProps {
  userRole?: string;
  marketId?: string;
  marketName?: string;
  userName?: string;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  userRole = 'VENDOR',
  marketId,
  marketName = 'Your Market',
  userName   = 'User',
}) => {
  const [stats, setStats]           = useState<AnalyticsStats | null>(null);
  const [loading, setLoading]       = useState(true);
  const [reportLoading, setReportLoading] = useState(false);
  const [kycQueue, setKycQueue]     = useState<any[]>([]);
  const [activeTab, setActiveTab]   = useState<'overview' | 'kyc' | 'vendors'>('overview');

  const isAdmin        = ['MARKET_MASTER', 'SUPER_ADMIN', 'NATIONAL_ADMIN'].includes(userRole);
  const isSuperAdmin   = userRole === 'SUPER_ADMIN';

  const token = () => localStorage.getItem('mmis_token');

  const fetchStats = async () => {
    setLoading(true);
    try {
      const url = marketId
        ? `/api/documents/analytics/stats?marketId=${marketId}`
        : `/api/documents/analytics/stats`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.ok) {
        const data = await res.json();
        setStats(data.data);
      }
    } catch {}
    setLoading(false);
  };

  const fetchKycQueue = async () => {
    if (!isAdmin) return;
    try {
      const res = await fetch('/api/documents/kyc/queue?status=PENDING', {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) {
        const data = await res.json();
        setKycQueue(data.data || []);
      }
    } catch {}
  };

  useEffect(() => { fetchStats(); fetchKycQueue(); }, [marketId]);

  const handleGenerateReport = async () => {
    if (!marketId) return;
    setReportLoading(true);
    try {
      const res = await fetch(`/api/documents/analytics/${marketId}/report/pdf`, {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (res.ok) {
        const blob = await res.blob();
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `MarketReport-${marketId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch {}
    setReportLoading(false);
  };

  const handleKycAction = async (submissionId: string, action: 'APPROVED' | 'REJECTED', notes = '') => {
    await fetch(`/api/documents/kyc/${submissionId}/review`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
      body:    JSON.stringify({ action, notes })
    });
    fetchKycQueue();
    fetchStats();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-center">
          <Loader2 className="animate-spin text-blue-600 mx-auto mb-3" size={40} />
          <p className="text-slate-500 text-sm">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const s = stats;

  return (
    <div className="space-y-6 pb-10">
      {/* Header ---------------------------------------------------------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900">
            {isSuperAdmin ? 'System Analytics' : `${marketName} Analytics`}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            {isAdmin
              ? `Market intelligence for ${isSuperAdmin ? 'all markets' : marketName}`
              : `Your personal performance dashboard, ${userName}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { fetchStats(); fetchKycQueue(); }}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            <RefreshCw size={15} /> Refresh
          </button>
          {isAdmin && marketId && (
            <button
              onClick={handleGenerateReport}
              disabled={reportLoading}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 disabled:opacity-60 transition"
            >
              {reportLoading
                ? <><Loader2 size={15} className="animate-spin" /> Generating...</>
                : <><Download size={15} /> Generate Report</>}
            </button>
          )}
        </div>
      </div>

      {/* Tabs (admin only) ─────────────────────────────────────────────────── */}
      {isAdmin && (
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          {[
            { id: 'overview', label: 'Overview',     icon: <BarChart3 size={14} /> },
            { id: 'kyc',      label: `KYC Queue (${kycQueue.length})`, icon: <ShieldCheck size={14} /> },
            { id: 'vendors',  label: 'Vendors',      icon: <Users size={14} /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* ── Overview Tab / Vendor Personal View ─────────────────────────────── */}
      {(activeTab === 'overview' || !isAdmin) && s && (
        <>
          {/* KPI Cards */}
          <div className={`grid gap-4 ${isAdmin ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-2'}`}>
            {isAdmin && (
              <>
                <KpiCard
                  title="Total Facilities"
                  value={s.occupancy.total}
                  subtitle={`${s.occupancy.occupied} occupied`}
                  icon={<Building2 size={20} />}
                  color="blue"
                />
                <KpiCard
                  title="Occupancy Rate"
                  value={`${s.occupancy.rate}%`}
                  subtitle={`${s.occupancy.vacant} vacant`}
                  icon={<PieChart size={20} />}
                  color={s.occupancy.rate >= 70 ? 'green' : s.occupancy.rate >= 40 ? 'amber' : 'red'}
                />
                <KpiCard
                  title="Total Vendors"
                  value={s.vendors.total}
                  subtitle={`${s.vendors.kycVerified} KYC verified`}
                  icon={<Users size={20} />}
                  color="purple"
                />
                <KpiCard
                  title="Revenue Collected"
                  value={formatUGX(s.revenue.totalCollected)}
                  subtitle="Total market rent"
                  icon={<DollarSign size={20} />}
                  color="green"
                />
              </>
            )}

            {!isAdmin && (
              <>
                <KpiCard title="KYC Status"      value="Verified" subtitle="Identity confirmed" icon={<ShieldCheck size={20} />} color="green" />
                <KpiCard title="Active Shops"     value="1"        subtitle="Currently leased"   icon={<Building2 size={20} />}  color="blue" />
              </>
            )}
          </div>

          {/* Occupancy Bar (admin only) */}
          {isAdmin && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <BarChart3 size={18} className="text-blue-600" /> Facility Occupancy Breakdown
              </h3>
              <div className="flex gap-6 mb-5">
                <LegendDot color="bg-blue-600"    label={`Occupied (${s.occupancy.occupied})`} />
                <LegendDot color="bg-slate-200"   label={`Vacant (${s.occupancy.vacant})`} />
              </div>
              {/* Stacked bar */}
              <div className="w-full h-10 bg-slate-100 rounded-xl overflow-hidden flex">
                <div
                  className="bg-blue-600 h-full flex items-center justify-center text-white text-xs font-bold transition-all"
                  style={{ width: `${s.occupancy.rate}%` }}
                >
                  {s.occupancy.rate > 15 ? `${s.occupancy.rate}%` : ''}
                </div>
                <div className="bg-slate-200 h-full flex-1 flex items-center justify-center text-slate-500 text-xs font-bold">
                  {s.occupancy.rate < 85 ? `${(100 - s.occupancy.rate).toFixed(1)}% Vacant` : ''}
                </div>
              </div>

              {/* Compliance row */}
              <div className="mt-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-semibold text-slate-700">Vendor Compliance</span>
                  <span className="text-green-600 font-bold">
                    {s.vendors.total > 0
                      ? `${((s.vendors.compliant / s.vendors.total) * 100).toFixed(1)}%`
                      : 'N/A'}
                  </span>
                </div>
                <div className="flex gap-6">
                  <LegendDot color="bg-green-500"  label={`Compliant (${s.vendors.compliant})`} />
                  <LegendDot color="bg-red-400"     label={`Delinquent (${s.vendors.delinquent})`} />
                  <LegendDot color="bg-amber-400"   label={`KYC Pending (${s.vendors.kycPending})`} />
                </div>
                <div className="w-full h-6 bg-slate-100 rounded-lg overflow-hidden flex mt-3">
                  {s.vendors.total > 0 && (
                    <>
                      <div className="bg-green-500 h-full" style={{ width: `${(s.vendors.compliant / s.vendors.total) * 100}%` }} />
                      <div className="bg-amber-400 h-full" style={{ width: `${(s.vendors.kycPending / s.vendors.total) * 100}%` }} />
                      <div className="bg-red-400 h-full"   style={{ width: `${(s.vendors.delinquent / s.vendors.total) * 100}%` }} />
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── KYC Queue Tab ───────────────────────────────────────────────────── */}
      {activeTab === 'kyc' && isAdmin && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Pending KYC Submissions</h3>
              <p className="text-xs text-slate-500 mt-0.5">Review and approve/reject vendor identity documents</p>
            </div>
            <span className="px-3 py-1 bg-amber-100 text-amber-700 font-bold text-xs rounded-full">
              {kycQueue.length} pending
            </span>
          </div>
          {kycQueue.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <CheckCircle2 size={40} className="mx-auto mb-3 text-green-300" />
              <p className="font-semibold">All KYC submissions reviewed!</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {kycQueue.map((sub: any) => {
                const profile = sub.stakeholder?.user?.profile;
                const vendor  = sub.stakeholder?.vendor;
                return (
                  <div key={sub.id} className="px-6 py-5 hover:bg-slate-50 transition">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate">
                          {profile ? `${profile.firstName} ${profile.lastName}` : 'Unknown'}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {vendor?.businessName || 'No Business Name'} • Submitted {new Date(sub.submissionDate).toLocaleDateString()}
                        </p>
                        {/* IDs from metadata */}
                        <div className="flex gap-3 mt-2 flex-wrap">
                          {sub.metadata?.nidNumber && <IdBadge label="NID" value={sub.metadata.nidNumber} />}
                          {sub.metadata?.tinNumber && <IdBadge label="TIN" value={sub.metadata.tinNumber} />}
                          {sub.metadata?.binnNumber && <IdBadge label="BINN" value={sub.metadata.binnNumber} />}
                        </div>
                        {/* Document Count */}
                        <p className="text-xs text-slate-400 mt-2">
                          {sub.stakeholder?.documents?.length || 0} document(s) attached
                        </p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => handleKycAction(sub.id, 'APPROVED')}
                          className="flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition"
                        >
                          <CheckCircle2 size={14} /> Approve
                        </button>
                        <button
                          onClick={() => {
                            const reason = prompt('Rejection reason (optional):') ?? '';
                            handleKycAction(sub.id, 'REJECTED', reason);
                          }}
                          className="flex items-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-lg border border-red-200 transition"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Vendors Summary Tab ─────────────────────────────────────────────── */}
      {activeTab === 'vendors' && isAdmin && s && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Total Vendors"  value={s.vendors.total}       icon={<Users size={20}/>}       color="indigo" />
          <StatCard title="KYC Verified"   value={s.vendors.kycVerified}  icon={<ShieldCheck size={20}/>} color="green"  />
          <StatCard title="KYC Pending"    value={s.vendors.kycPending}   icon={<Clock size={20}/>}       color="amber"  />
          <StatCard title="Delinquent"     value={s.vendors.delinquent}   icon={<AlertTriangle size={20}/>} color="red"  />
          <StatCard title="Compliant"      value={s.vendors.compliant}    icon={<TrendingUp size={20}/>}  color="green"  />
          <StatCard title="Revenue (UGX)"  value={formatUGX(s.revenue.totalCollected)} icon={<DollarSign size={20}/>} color="blue" />
        </div>
      )}
    </div>
  );
};

// ── Sub-components ─────────────────────────────────────────────────────────────
const COLOR_MAP: Record<string, string> = {
  blue:   'bg-blue-50 text-blue-600 border-blue-100',
  green:  'bg-green-50 text-green-600 border-green-100',
  amber:  'bg-amber-50 text-amber-600 border-amber-100',
  red:    'bg-red-50 text-red-600 border-red-100',
  purple: 'bg-purple-50 text-purple-600 border-purple-100',
  indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
};

const KpiCard: React.FC<{ title: string; value: string | number; subtitle?: string; icon: React.ReactNode; color: string }> = ({ title, value, subtitle, icon, color }) => (
  <div className={`bg-white border ${COLOR_MAP[color]?.split(' ')[2] || 'border-slate-100'} rounded-2xl p-5`}>
    <div className="flex items-start justify-between mb-3">
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</p>
      <div className={`p-2 rounded-xl ${COLOR_MAP[color]?.split(' ').slice(0,2).join(' ')}`}>
        {icon}
      </div>
    </div>
    <p className="text-3xl font-black text-slate-900">{value}</p>
    {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
  </div>
);

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
  <div className={`bg-white border ${COLOR_MAP[color]?.split(' ')[2] || 'border-slate-100'} rounded-2xl p-5 flex items-center gap-4`}>
    <div className={`p-3 rounded-xl ${COLOR_MAP[color]?.split(' ').slice(0,2).join(' ')}`}>{icon}</div>
    <div>
      <p className="text-2xl font-black text-slate-900">{value}</p>
      <p className="text-xs text-slate-500 font-medium mt-0.5">{title}</p>
    </div>
  </div>
);

const LegendDot: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <div className="flex items-center gap-1.5">
    <div className={`w-3 h-3 rounded-full ${color}`} />
    <span className="text-xs text-slate-600">{label}</span>
  </div>
);

const IdBadge: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full font-mono">
    <span className="font-bold text-slate-500">{label}:</span> {value}
  </span>
);

function formatUGX(amount: number): string {
  if (!amount) return '0';
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000)     return `${(amount / 1_000).toFixed(0)}K`;
  return amount.toLocaleString();
}

export default AnalyticsDashboard;
