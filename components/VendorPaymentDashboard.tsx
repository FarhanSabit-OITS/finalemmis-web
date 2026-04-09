import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, Receipt, Wallet } from 'lucide-react';
import { ApiService } from '../services/api';
import { PaymentHistory, PaymentSummary, RentPayment } from '../types';

interface VendorPaymentDashboardProps {
  vendorId: string;
  vendorName: string;
}

export const VendorPaymentDashboard: React.FC<VendorPaymentDashboardProps> = ({ vendorId, vendorName }) => {
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [rentPayments, setRentPayments] = useState<RentPayment[]>([]);
  const [history, setHistory] = useState<PaymentHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true);
        const [summaryRes, rentRes, historyRes] = await Promise.all([
          ApiService.payments.getVendorSummary(vendorId),
          ApiService.payments.getVendorRentPayments(vendorId),
          ApiService.payments.getVendorPaymentHistory(vendorId),
        ]);
        setSummary(summaryRes.data.data);
        setRentPayments(rentRes.data.data.payments || []);
        setHistory(historyRes.data.data || []);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [vendorId]);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading payments...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-2xl font-bold text-slate-900">Payments</h2>
        <p className="text-slate-600">Rent status, dues, and payment history for {summary?.vendor?.name || vendorName}</p>
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border p-5"><Wallet className="text-blue-600 mb-2" /><div className="text-sm text-slate-500">Outstanding</div><div className="text-2xl font-bold">{summary.totalOutstanding?.toLocaleString() || 0} UGX</div></div>
          <div className="bg-white rounded-xl border p-5"><AlertTriangle className="text-red-600 mb-2" /><div className="text-sm text-slate-500">Overdue</div><div className="text-2xl font-bold">{summary.totalOverdue.toLocaleString()} UGX</div></div>
          <div className="bg-white rounded-xl border p-5"><Clock3 className="text-amber-600 mb-2" /><div className="text-sm text-slate-500">Pending</div><div className="text-2xl font-bold">{(summary.totalPending || 0).toLocaleString()} UGX</div></div>
          <div className="bg-white rounded-xl border p-5"><CheckCircle2 className="text-green-600 mb-2" /><div className="text-sm text-slate-500">Paid This Month</div><div className="text-2xl font-bold">{summary.totalPaidThisMonth.toLocaleString()} UGX</div></div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b"><h3 className="font-semibold text-lg">Rent Ledger</h3><p className="text-sm text-slate-500">Each month shows paid amount, remaining due, and installment activity.</p></div>
        <div className="divide-y">
          {rentPayments.map((payment) => (
            <div key={payment.id} className="p-6 space-y-3">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900">{payment.periodLabel} • Facility {payment.unitNumber}</div>
                  <div className="text-sm text-slate-500">Due {new Date(payment.dueDate).toLocaleDateString()} {payment.daysOverdue ? `• ${payment.daysOverdue} days overdue` : ''}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900">{(payment.outstandingAmount || 0).toLocaleString()} UGX due</div>
                  <div className="text-sm text-slate-500">{(payment.paidAmount || 0).toLocaleString()} / {payment.amount.toLocaleString()} UGX paid</div>
                </div>
              </div>
              {!!payment.installments?.length && (
                <div className="bg-slate-50 border rounded-lg p-4">
                  <div className="text-sm font-medium mb-2">Installments</div>
                  <div className="space-y-2">
                    {payment.installments.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <span>{new Date(item.paymentDate).toLocaleDateString()} • {item.method}</span>
                        <span className="font-medium">{item.amount.toLocaleString()} UGX</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b"><h3 className="font-semibold text-lg">Payment History</h3></div>
        <div className="divide-y">
          {history.map((payment) => (
            <div key={payment.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Receipt className="text-slate-400" size={18} />
                <div>
                  <div className="font-medium text-slate-900">{payment.description}</div>
                  <div className="text-sm text-slate-500">{payment.method} • {payment.reference}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-slate-900">{payment.amount.toLocaleString()} UGX</div>
                <div className="text-sm text-slate-500">{new Date(payment.paymentDate).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
