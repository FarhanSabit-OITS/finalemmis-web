import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, FileUp, Loader2, Search, Wallet, ShieldCheck } from 'lucide-react';
import { ApiService } from '../services/api';
import {
  AdminPaymentCollections,
  AdminVendorPaymentRow,
  OutstandingPayment,
  PaymentMethod,
  PaymentSummary,
  RentPayment,
} from '../types';
import { Pagination } from '../types/base';

const initialPagination: Pagination = {
  currentPage: 1,
  totalPages: 1,
  totalCount: 0,
  limit: 10,
  hasNext: false,
  hasPrev: false,
};

const inputClassName = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100';

export const AdminPaymentDashboard: React.FC = () => {
  const [collections, setCollections] = useState<AdminPaymentCollections | null>(null);
  const [outstandingPayments, setOutstandingPayments] = useState<OutstandingPayment[]>([]);
  const [outstandingPagination, setOutstandingPagination] = useState<Pagination>(initialPagination);
  const [vendors, setVendors] = useState<AdminVendorPaymentRow[]>([]);
  const [pagination, setPagination] = useState<Pagination>(initialPagination);
  const [search, setSearch] = useState('');
  const [outstandingSearch, setOutstandingSearch] = useState('');
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [vendorSummary, setVendorSummary] = useState<PaymentSummary | null>(null);
  const [vendorLedger, setVendorLedger] = useState<RentPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [outstandingLoading, setOutstandingLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    rentPaymentId: '',
    amount: '',
    paymentMethod: PaymentMethod.CASH,
    paymentDate: '',
    transactionId: '',
    notes: '',
    periodMonth: '',
  });

  const selectedVendor = useMemo(
    () => vendors.find((item) => item.vendorId === selectedVendorId) || null,
    [vendors, selectedVendorId]
  );

  const formatRangeText = (itemsCount: number, state: Pagination) => {
    const start = itemsCount ? ((state.currentPage - 1) * state.limit) + 1 : 0;
    const end = Math.min(state.currentPage * state.limit, state.totalCount);
    return `Showing ${start} to ${end} of ${state.totalCount}`;
  };

  const loadVendorLedger = async (vendorId: string) => {
    const [summaryRes, rentRes] = await Promise.allSettled([
      ApiService.payments.getVendorSummary(vendorId),
      ApiService.payments.getVendorRentPayments(vendorId),
    ]);

    setVendorSummary(summaryRes.status === 'fulfilled' ? summaryRes.value.data.data : null);
    setVendorLedger(rentRes.status === 'fulfilled' ? (rentRes.value.data.data.payments || []) : []);
    setForm((prev) => ({ ...prev, rentPaymentId: '' }));
  };

  const loadOutstandingPayments = async (
    page = outstandingPagination.currentPage,
    nextSearch = outstandingSearch,
    showSpinner = true
  ) => {
    if (showSpinner) setOutstandingLoading(true);
    try {
      const response = await ApiService.payments.getOutstandingPayments({
        page,
        limit: outstandingPagination.limit,
        search: nextSearch || undefined,
      });
      setOutstandingPayments(response.data.data.rows || []);
      setOutstandingPagination(response.data.data.pagination || initialPagination);
    } catch (error: any) {
      console.error('Outstanding payments load failed:', error);
      setLoadError(error?.response?.data?.message || error?.message || 'Failed to load outstanding items.');
    } finally {
      if (showSpinner) setOutstandingLoading(false);
    }
  };

  const loadDashboard = async (page = pagination.currentPage, nextSearch = search, preserveVendorId?: string) => {
    if (!loading) setTableLoading(true);
    setLoadError(null);

    try {
      const [collectionsRes, vendorListRes] = await Promise.allSettled([
        ApiService.payments.getAdminCollections(),
        ApiService.payments.getVendorsWithPayments({ page, limit: pagination.limit, search: nextSearch || undefined }),
      ]);

      if (collectionsRes.status === 'fulfilled') setCollections(collectionsRes.value.data.data);

      if (vendorListRes.status !== 'fulfilled') {
        throw vendorListRes.reason;
      }

      const rows = vendorListRes.value.data.data.rows || [];
      const nextPagination = vendorListRes.value.data.data.pagination || initialPagination;
      setVendors(rows);
      setPagination(nextPagination);

      const visibleSelectedVendorId = rows.some((item: AdminVendorPaymentRow) => item.vendorId === selectedVendorId)
        ? selectedVendorId
        : '';
      const nextVendorId = preserveVendorId || visibleSelectedVendorId || rows[0]?.vendorId || '';
      if (nextVendorId) {
        setSelectedVendorId(nextVendorId);
        void loadVendorLedger(nextVendorId);
      } else {
        setSelectedVendorId('');
        setVendorSummary(null);
        setVendorLedger([]);
      }

      void loadOutstandingPayments(1, outstandingSearch, false);
    } catch (error: any) {
      console.error('Payment admin load failed:', error);
      setLoadError(error?.response?.data?.message || error?.message || 'Failed to load payment administration data.');
    } finally {
      setLoading(false);
      setTableLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(1, '');
  }, []);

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
      setSaveError('Select the rent month first.');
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
      setForm({
        rentPaymentId: '',
        amount: '',
        paymentMethod: PaymentMethod.CASH,
        paymentDate: '',
        transactionId: '',
        notes: '',
        periodMonth: '',
      });
      setSaveSuccess('Payment saved successfully.');
      await loadDashboard(pagination.currentPage, search, selectedVendorId);
    } catch (error: any) {
      console.error('Save payment failed:', error);
      setSaveError(error?.response?.data?.message || error?.message || 'Failed to save payment.');
    } finally {
      setSaving(false);
    }
  };

  const triggerAudit = async () => {
    setSaving(true);
    try {
      const response = await ApiService.compliance.triggerAudit();
      alert(`Audit Complete: ${response.data.data.rentRecordsProcessed} rent records processed, ${response.data.data.expiringDocsNotified} doc notices sent.`);
      await loadDashboard();
    } catch (error: any) {
      alert("Audit failed: " + (error.response?.data?.message || error.message));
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
      <div className="bg-white rounded-xl border p-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Payment Administration</h2>
          <p className="text-slate-600">Super admins see all markets. Market admins are automatically limited to their own market.</p>
        </div>
        <button 
          onClick={triggerAudit}
          disabled={saving}
          className="bg-slate-900 text-white px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 disabled:opacity-50 transition-all border border-slate-700 shadow-sm"
        >
          <ShieldCheck size={18} />
          {saving ? 'Auditing...' : 'Trigger Compliance Audit'}
        </button>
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
            <p className="text-sm text-slate-500">Showing 10 vendors per page. More rows load only when you move between pages.</p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                placeholder="Search vendor name, code, email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
              />
            </div>
            <button className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-medium shadow-sm hover:bg-indigo-700" onClick={handleSearchSubmit}>Search</button>
          </div>
        </div>
        <div className="relative overflow-x-auto">
          {tableLoading && (
            <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          )}
          <div className="max-h-[500px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 sticky top-0 z-[1]">
                <tr>
                  <th className="px-4 py-3 text-left">Vendor</th>
                  <th className="px-4 py-3 text-left">Market</th>
                  <th className="px-4 py-3 text-left">Facilities</th>
                  <th className="px-4 py-3 text-right">Outstanding</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {vendors.map((vendor) => (
                  <tr
                    key={vendor.vendorId}
                    className={`cursor-pointer hover:bg-slate-50 ${selectedVendorId === vendor.vendorId ? 'bg-blue-50' : ''}`}
                    onClick={() => handleVendorChange(vendor.vendorId)}
                  >
                    <td className="px-4 py-3"><div className="font-medium">{vendor.vendorName}</div><div className="text-xs text-slate-500">{vendor.vendorCode}</div></td>
                    <td className="px-4 py-3">{vendor.marketName}</td>
                    <td className="px-4 py-3">{Array.isArray(vendor.unitNumbers) ? vendor.unitNumbers.join(', ') : 'N/A'}</td>
                    <td className="px-4 py-3 text-right">{vendor.totalOutstanding.toLocaleString()} UGX</td>
                    <td className="px-4 py-3 text-right">{vendor.totalPaid.toLocaleString()} UGX</td>
                    <td className="px-4 py-3 text-right">{vendor.paymentStatus}</td>
                  </tr>
                ))}
                {!vendors.length && (
                  <tr>
                    <td className="px-4 py-6 text-slate-500" colSpan={6}>No vendors found for this page/filter.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="px-6 py-4 border-t bg-slate-50 flex items-center justify-between">
          <div className="text-sm text-slate-600">{formatRangeText(vendors.length, pagination)} vendors</div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 rounded-lg border bg-white disabled:opacity-50" disabled={!pagination.hasPrev || tableLoading} onClick={() => loadDashboard(pagination.currentPage - 1, search)}><ChevronLeft size={16} /></button>
            <div className="px-4 py-2 rounded-lg border bg-white text-sm">Page {pagination.currentPage} of {pagination.totalPages}</div>
            <button className="px-3 py-2 rounded-lg border bg-white disabled:opacity-50" disabled={!pagination.hasNext || tableLoading} onClick={() => loadDashboard(pagination.currentPage + 1, search)}><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <div>
            <h3 className="font-semibold text-lg">Record Or Update Rent Payment</h3>
            <p className="text-sm text-slate-500">Use the month picker and clearer form sections. The save flow remains receipt-first and unchanged underneath.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Vendor</span>
              <select className={inputClassName} value={selectedVendorId} onChange={(e) => handleVendorChange(e.target.value)}>
                <option value="">Select vendor</option>
                {vendors.map((vendor) => <option key={vendor.vendorId} value={vendor.vendorId}>{vendor.vendorName} • {vendor.marketName}</option>)}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Rent month</span>
              <input className={inputClassName} type="month" value={form.periodMonth} onChange={(e) => setForm({ ...form, periodMonth: e.target.value })} />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Due row</span>
            <select className={inputClassName} value={form.rentPaymentId} onChange={(e) => setForm({ ...form, rentPaymentId: e.target.value })}>
              <option value="">Match by month / create if missing</option>
              {vendorLedger.map((item) => <option key={item.id} value={item.id}>{item.periodLabel} • Facility {item.unitNumber} • Due {item.outstandingAmount?.toLocaleString()} UGX</option>)}
            </select>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Amount paid</span>
              <input className={inputClassName} type="number" min="0" step="0.01" placeholder="Enter paid amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Payment date</span>
              <input className={inputClassName} type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Payment method</span>
              <select className={inputClassName} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })}>
                {Object.values(PaymentMethod).map((method) => <option key={method} value={method}>{method}</option>)}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-slate-700">Reference / transaction ID</span>
              <input className={inputClassName} placeholder="Optional payment reference" value={form.transactionId} onChange={(e) => setForm({ ...form, transactionId: e.target.value })} />
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Notes</span>
            <textarea className={inputClassName} rows={3} placeholder="Optional notes about this receipt or installment" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </label>

          <label className="border border-dashed border-slate-300 rounded-2xl p-4 flex items-center gap-3 cursor-pointer bg-slate-50 hover:bg-slate-100 transition">
            <FileUp size={18} />
            <span className="text-sm text-slate-600">{evidenceFile ? evidenceFile.name : 'Upload receipt / evidence document'}</span>
            <input type="file" className="hidden" onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)} />
          </label>

          <button onClick={handleRecordPayment} disabled={saving} className="w-full bg-indigo-600 text-white rounded-xl py-3 font-medium hover:bg-indigo-700 disabled:opacity-60 flex items-center justify-center gap-2">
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
                    <div className="font-medium">{item.periodLabel} • Facility {item.unitNumber}</div>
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
            {!vendorLedger.length && <div className="p-5 text-sm text-slate-500">No rent ledger entries found for the selected vendor.</div>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="p-6 border-b flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-semibold text-lg">Outstanding Items</h3>
            <p className="text-sm text-slate-500">Showing 10 rows per page with on-demand loading and a scrollable list.</p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                placeholder="Search vendor, facility, month"
                value={outstandingSearch}
                onChange={(e) => setOutstandingSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadOutstandingPayments(1, outstandingSearch)}
              />
            </div>
            <button className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-medium shadow-sm hover:bg-indigo-700" onClick={() => loadOutstandingPayments(1, outstandingSearch)}>Search</button>
          </div>
        </div>
        <div className="relative">
          {outstandingLoading && (
            <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
          )}
          <div className="divide-y max-h-[420px] overflow-y-auto">
            {outstandingPayments.map((payment) => (
              <div key={`${payment.vendorId}-${payment.unitNumber}-${payment.periodLabel}`} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50">
                <div className="min-w-0">
                  <div className="font-medium">{payment.vendorName}</div>
                  <div className="text-sm text-slate-500">Facility {payment.unitNumber} • {payment.periodLabel}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-semibold">{payment.amountDue.toLocaleString()} UGX</div>
                  <div className="text-sm text-slate-500">{payment.status} • due {new Date(payment.dueDate).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
            {!outstandingPayments.length && <div className="p-5 text-sm text-slate-500">No outstanding items found for this page/filter.</div>}
          </div>
        </div>
        <div className="px-6 py-4 border-t bg-slate-50 flex items-center justify-between">
          <div className="text-sm text-slate-600">{formatRangeText(outstandingPayments.length, outstandingPagination)} outstanding items</div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 rounded-lg border bg-white disabled:opacity-50" disabled={!outstandingPagination.hasPrev || outstandingLoading} onClick={() => loadOutstandingPayments(outstandingPagination.currentPage - 1, outstandingSearch)}><ChevronLeft size={16} /></button>
            <div className="px-4 py-2 rounded-lg border bg-white text-sm">Page {outstandingPagination.currentPage} of {outstandingPagination.totalPages}</div>
            <button className="px-3 py-2 rounded-lg border bg-white disabled:opacity-50" disabled={!outstandingPagination.hasNext || outstandingLoading} onClick={() => loadOutstandingPayments(outstandingPagination.currentPage + 1, outstandingSearch)}><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};
