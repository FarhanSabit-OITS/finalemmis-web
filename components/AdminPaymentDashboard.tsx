import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, FileUp, Loader2, Search, Wallet } from 'lucide-react';
import { ApiService } from '../services/api';
import { AdminPaymentCollections, AdminVendorPaymentRow, OutstandingPayment, PaymentMethod, PaymentSummary, RentPayment, VendorPagination } from '../types';

const initialPagination: VendorPagination = {
  currentPage: 1,
  totalPages: 1,
  totalCount: 0,
  limit: 20,
  hasNext: false,
  hasPrev: false,
};

export const AdminPaymentDashboard: React.FC = () => {
  const [collections, setCollections] = useState<AdminPaymentCollections | null>(null);
  const [outstandingPayments, setOutstandingPayments] = useState<OutstandingPayment[]>([]);
  const [vendors, setVendors] = useState<AdminVendorPaymentRow[]>([]);
  const [pagination, setPagination] = useState<VendorPagination>(initialPagination);
  const [search, setSearch] = useState('');
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [vendorSummary, setVendorSummary] = useState<PaymentSummary | null>(null);
  const [vendorLedger, setVendorLedger] = useState<RentPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [form, setForm] = useState({ rentPaymentId: '', amount: '', paymentMethod: PaymentMethod.CASH, paymentDate: '', transactionId: '', notes: '', periodMonth: '' });

  const selectedVendor = useMemo(() => vendors.find((item) => item.vendorId === selectedVendorId) || null, [vendors, selectedVendorId]);

  const loadVendorLedger = async (vendorId: string) => {
    const [summaryRes, rentRes] = await Promise.allSettled([
      ApiService.payments.getVendorSummary(vendorId),
      ApiService.payments.getVendorRentPayments(vendorId),
    ]);

    setVendorSummary(summaryRes.status === 'fulfilled' ? summaryRes.value.data.data : null);
    setVendorLedger(rentRes.status === 'fulfilled' ? (rentRes.value.data.data.payments || []) : []);
    setForm((prev) => ({ ...prev, rentPaymentId: '' }));
  };

  const loadDashboard = async (page = pagination.currentPage, nextSearch = search, preserveVendorId?: string) => {
    if (!loading) setTableLoading(true);
    setLoadError(null);
    try {
      const [collectionsRes, outstandingRes, vendorListRes] = await Promise.allSettled([
        ApiService.payments.getAdminCollections(),
        ApiService.payments.getOutstandingPayments(),
        ApiService.payments.getVendorsWithPayments({ page, limit: pagination.limit, search: nextSearch || undefined }),
      ]);

      if (collectionsRes.status === 'fulfilled') setCollections(collectionsRes.value.data.data);
      if (outstandingRes.status === 'fulfilled') setOutstandingPayments(outstandingRes.value.data.data || []);

      if (vendorListRes.status !== 'fulfilled') {
        throw vendorListRes.reason;
      }

      const rows = vendorListRes.value.data.data.rows || [];
      const nextPagination = vendorListRes.value.data.data.pagination || initialPagination;
      setVendors(rows);
      setPagination(nextPagination);

      const nextVendorId = preserveVendorId || selectedVendorId || rows[0]?.vendorId || '';
      if (nextVendorId) {
        setSelectedVendorId(nextVendorId);
        await loadVendorLedger(nextVendorId);
      } else {
        setSelectedVendorId('');
        setVendorSummary(null);
        setVendorLedger([]);
      }
    } catch (error: any) {
      console.error('Payment admin load failed:', error);
      setLoadError(error?.response?.data?.message || error?.message || 'Failed to load payment administration data.');
    } finally {
      setLoading(false);
      setTableLoading(false);
    }
  };

  useEffect(() => { loadDashboard(1, ''); }, []);

  const handleVendorChange = async (vendorId: string) => {
    setSelectedVendorId(vendorId);
    await loadVendorLedger(vendorId);
  };

  const handleSearchSubmit = async () => {
    await loadDashboard(1, search, '');
  };

  const handleRecordPayment = async () => {
    setSaveError(null);
    setSaveSuccess(null);

    if (!selectedVendorId) {
      setSaveError('Select a vendor first.');
      return;
    }
    if (!evidenceFile) {
      setSaveError('Upload the receipt or payment evidence first.');
      return;
    }
    if (!form.amount || Number(form.amount) <= 0) {
      setSaveError('Enter a valid payment amount.');
      return;
    }
    if (!form.periodMonth) {
      setSaveError('Enter the rent month in YYYY-MM format.');
      return;
    }

    try {
      setSaving(true);
      const evidence = await ApiService.payments.uploadEvidence(selectedVendorId, evidenceFile);
      await ApiService.payments.recordRentPayment({
        vendorId: selectedVendorId,
        rentPaymentId: form.rentPaymentId || undefined,
        amount: Number(form.amount),
        paymentMethod: form.paymentMethod,
        paymentDate: form.paymentDate || undefined,
        transactionId: form.transactionId || undefined,
        notes: form.notes || undefined,
        documentId: evidence.data.data.id,
        periodMonth: form.periodMonth,
      });
      setEvidenceFile(null);
      setForm({ rentPaymentId: '', amount: '', paymentMethod: PaymentMethod.CASH, paymentDate: '', transactionId: '', notes: '', periodMonth: '' });
      setSaveSuccess('Payment saved successfully.');
      await loadDashboard(pagination.currentPage, search, selectedVendorId);
    } catch (error: any) {
      console.error('Save payment failed:', error);
      setSaveError(error?.response?.data?.message || error?.message || 'Failed to save payment.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-slate-600">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
          <p className="font-medium">Loading payment administration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border p-6">
        <h2 className="text-2xl font-bold text-slate-900">Payment Administration</h2>
        <p className="text-slate-600">Super admins see all markets. Market admins are automatically limited to their own market.</p>
      </div>

      {loadError && <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4">{loadError}</div>}
      {saveError && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">{saveError}</div>}
      {saveSuccess && <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4">{saveSuccess}</div>}

      {collections && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border p-5"><Wallet className="text-blue-600 mb-2" /><div className="text-sm text-slate-500">Total Revenue</div><div className="text-2xl font-bold">{collections.totalRevenue.toLocaleString()} UGX</div></div>
          <div className="bg-white rounded-xl border p-5"><CheckCircle2 className="text-green-600 mb-2" /><div className="text-sm text-slate-500">This Month</div><div className="text-2xl font-bold">{collections.monthlyRevenue.toLocaleString()} UGX</div></div>
          <div className="bg-white rounded-xl border p-5"><Loader2 className="text-amber-600 mb-2" /><div className="text-sm text-slate-500">Pending</div><div className="text-2xl font-bold">{collections.pendingPayments.toLocaleString()} UGX</div></div>
          <div className="bg-white rounded-xl border p-5"><AlertTriangle className="text-red-600 mb-2" /><div className="text-sm text-slate-500">Overdue</div><div className="text-2xl font-bold">{collections.overduePayments.toLocaleString()} UGX</div></div>
        </div>
      )}

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="p-6 border-b flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-semibold text-lg">Vendor Payment Overview</h3>
            <p className="text-sm text-slate-500">Joined vendor list with payment totals and rent status.</p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input className="w-full border rounded-lg pl-9 pr-3 py-2" placeholder="Search vendor name, code, email" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()} />
            </div>
            <button className="px-4 py-2 rounded-lg bg-indigo-600 text-white" onClick={handleSearchSubmit}>Search</button>
          </div>
        </div>
        <div className="overflow-x-auto relative">
          {tableLoading && (
            <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          )}
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left">Vendor</th>
                <th className="px-4 py-3 text-left">Market</th>
                <th className="px-4 py-3 text-left">Shops</th>
                <th className="px-4 py-3 text-right">Outstanding</th>
                <th className="px-4 py-3 text-right">Paid</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {vendors.map((vendor) => (
                <tr key={vendor.vendorId} className={`cursor-pointer hover:bg-slate-50 ${selectedVendorId === vendor.vendorId ? 'bg-blue-50' : ''}`} onClick={() => handleVendorChange(vendor.vendorId)}>
                  <td className="px-4 py-3"><div className="font-medium">{vendor.vendorName}</div><div className="text-xs text-slate-500">{vendor.vendorCode}</div></td>
                  <td className="px-4 py-3">{vendor.marketName}</td>
                  <td className="px-4 py-3">{vendor.shopNumbers.join(', ') || 'N/A'}</td>
                  <td className="px-4 py-3 text-right">{vendor.totalOutstanding.toLocaleString()} UGX</td>
                  <td className="px-4 py-3 text-right">{vendor.totalPaid.toLocaleString()} UGX</td>
                  <td className="px-4 py-3 text-right">{vendor.paymentStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t bg-slate-50 flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Showing {vendors.length ? ((pagination.currentPage - 1) * pagination.limit) + 1 : 0} to {Math.min(pagination.currentPage * pagination.limit, pagination.totalCount)} of {pagination.totalCount} vendors
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 rounded-lg border bg-white disabled:opacity-50" disabled={!pagination.hasPrev || tableLoading} onClick={() => loadDashboard(pagination.currentPage - 1, search)}><ChevronLeft size={16} /></button>
            <div className="px-4 py-2 rounded-lg border bg-white text-sm">Page {pagination.currentPage} of {pagination.totalPages}</div>
            <button className="px-3 py-2 rounded-lg border bg-white disabled:opacity-50" disabled={!pagination.hasNext || tableLoading} onClick={() => loadDashboard(pagination.currentPage + 1, search)}><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border p-6 space-y-4">
          <div>
            <h3 className="font-semibold text-lg">Record Or Update Rent Payment</h3>
            <p className="text-sm text-slate-500">Enter the month as `YYYY-MM`. Choose an existing due row or keep the default option to create one if missing.</p>
          </div>
          <select className="w-full border rounded-lg px-3 py-2" value={selectedVendorId} onChange={(e) => handleVendorChange(e.target.value)}>
            <option value="">Select vendor</option>
            {vendors.map((vendor) => <option key={vendor.vendorId} value={vendor.vendorId}>{vendor.vendorName} • {vendor.marketName}</option>)}
          </select>
          <input className="w-full border rounded-lg px-3 py-2" placeholder="Period month (YYYY-MM)" value={form.periodMonth} onChange={(e) => setForm({ ...form, periodMonth: e.target.value })} />
          <select className="w-full border rounded-lg px-3 py-2" value={form.rentPaymentId} onChange={(e) => setForm({ ...form, rentPaymentId: e.target.value })}>
            <option value="">Match by month / create if missing</option>
            {vendorLedger.map((item) => <option key={item.id} value={item.id}>{item.periodLabel} • Shop {item.shopNumber} • Due {item.outstandingAmount?.toLocaleString()} UGX</option>)}
          </select>
          <input className="w-full border rounded-lg px-3 py-2" placeholder="Amount paid" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <input className="w-full border rounded-lg px-3 py-2" type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} />
          <select className="w-full border rounded-lg px-3 py-2" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })}>
            {Object.values(PaymentMethod).map((method) => <option key={method} value={method}>{method}</option>)}
          </select>
          <input className="w-full border rounded-lg px-3 py-2" placeholder="Reference / transaction ID" value={form.transactionId} onChange={(e) => setForm({ ...form, transactionId: e.target.value })} />
          <textarea className="w-full border rounded-lg px-3 py-2" rows={3} placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <label className="border border-dashed rounded-xl p-4 flex items-center gap-3 cursor-pointer">
            <FileUp size={18} />
            <span className="text-sm text-slate-600">{evidenceFile ? evidenceFile.name : 'Upload receipt / evidence document'}</span>
            <input type="file" className="hidden" onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)} />
          </label>
          <button onClick={handleRecordPayment} disabled={saving} className="w-full bg-indigo-600 text-white rounded-lg py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-60 flex items-center justify-center gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{saving ? 'Saving Payment...' : 'Save Payment'}</span>
          </button>
        </div>

        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="font-semibold text-lg">Selected Vendor Ledger</h3>
            <p className="text-sm text-slate-500">{selectedVendor ? `${selectedVendor.vendorName} • ${selectedVendor.marketName}` : 'Select a vendor'}</p>
          </div>
          {vendorSummary && (
            <div className="p-6 grid grid-cols-2 gap-4 border-b bg-slate-50">
              <div><div className="text-xs text-slate-500 uppercase">Outstanding</div><div className="font-bold text-xl">{(vendorSummary.totalOutstanding || 0).toLocaleString()} UGX</div></div>
              <div><div className="text-xs text-slate-500 uppercase">Overdue</div><div className="font-bold text-xl">{vendorSummary.totalOverdue.toLocaleString()} UGX</div></div>
            </div>
          )}
          <div className="divide-y max-h-[520px] overflow-y-auto">
            {vendorLedger.map((item) => (
              <div key={item.id} className="p-5 space-y-2">
                <div className="flex justify-between gap-3">
                  <div>
                    <div className="font-medium">{item.periodLabel} • Shop {item.shopNumber}</div>
                    <div className="text-sm text-slate-500">Due {new Date(item.dueDate).toLocaleDateString()} {item.daysOverdue ? `• ${item.daysOverdue} days overdue` : ''}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{(item.outstandingAmount || 0).toLocaleString()} UGX due</div>
                    <div className="text-sm text-slate-500">{(item.paidAmount || 0).toLocaleString()} / {item.amount.toLocaleString()} UGX paid</div>
                  </div>
                </div>
                {!!item.installments?.length && (
                  <div className="bg-slate-50 rounded-lg border p-3 space-y-2">
                    {item.installments.map((installment) => (
                      <div key={installment.id} className="flex justify-between text-sm">
                        <span>{new Date(installment.paymentDate).toLocaleDateString()} • {installment.method}</span>
                        <span>{installment.amount.toLocaleString()} UGX</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="p-6 border-b"><h3 className="font-semibold text-lg">Outstanding Items</h3></div>
        <div className="divide-y">
          {outstandingPayments.map((payment) => (
            <div key={`${payment.vendorId}-${payment.periodLabel}`} className="p-4 flex items-center justify-between">
              <div>
                <div className="font-medium">{payment.vendorName}</div>
                <div className="text-sm text-slate-500">Shop {payment.shopNumber} • {payment.periodLabel}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">{payment.amountDue.toLocaleString()} UGX</div>
                <div className="text-sm text-slate-500">{payment.status} • due {new Date(payment.dueDate).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
