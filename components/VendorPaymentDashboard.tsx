import React, { useState, useEffect } from 'react';
import { CreditCard, Calendar, AlertTriangle, CheckCircle, Clock, DollarSign, Receipt, Bell } from 'lucide-react';
import { ApiService } from '../services/api';
import { PaymentGateway } from './PaymentGateway';
import { PaymentSummary, RentPayment, TaxPayment, PaymentHistory, PaymentStatus, PaymentType } from '../types';

interface VendorPaymentDashboardProps {
  vendorId: string;
  vendorName: string;
}

export const VendorPaymentDashboard: React.FC<VendorPaymentDashboardProps> = ({ vendorId, vendorName }) => {
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [rentPayments, setRentPayments] = useState<RentPayment[]>([]);
  const [taxPayments, setTaxPayments] = useState<TaxPayment[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [paymentData, setPaymentData] = useState<{ amount: number; description: string; type: PaymentType; contractId?: string } | null>(null);

  useEffect(() => {
    loadPaymentData();
  }, [vendorId]);

  const loadPaymentData = async () => {
    try {
      setLoading(true);
      const [summaryRes, rentRes, taxRes, historyRes] = await Promise.all([
        ApiService.payments.getVendorSummary(vendorId),
        ApiService.payments.getVendorRentPayments(vendorId),
        ApiService.payments.getVendorTaxPayments(vendorId),
        ApiService.payments.getVendorPaymentHistory(vendorId)
      ]);

      setSummary(summaryRes.data.data);
      setRentPayments(rentRes.data.data);
      setTaxPayments(taxRes.data.data);
      setPaymentHistory(historyRes.data.data);
    } catch (error) {
      console.error('Error loading payment data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentClick = (type: PaymentType, amount: number, description: string, contractId?: string) => {
    setPaymentData({ amount, description, type, contractId });
    setShowPaymentGateway(true);
  };

  const handlePaymentSuccess = (txId: string, method: string) => {
    setShowPaymentGateway(false);
    setPaymentData(null);
    // Refresh payment data
    loadPaymentData();
  };

  const getStatusColor = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PAID: return 'text-green-600 bg-green-100';
      case PaymentStatus.PENDING: return 'text-yellow-600 bg-yellow-100';
      case PaymentStatus.OVERDUE: return 'text-red-600 bg-red-100';
      case PaymentStatus.FAILED: return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.PAID: return <CheckCircle size={16} />;
      case PaymentStatus.PENDING: return <Clock size={16} />;
      case PaymentStatus.OVERDUE: return <AlertTriangle size={16} />;
      default: return <Clock size={16} />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Dashboard</h2>
        <p className="text-gray-600">Manage your rent and tax payments for {vendorName}</p>
      </div>

      {/* Payment Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rent Due</p>
                <p className="text-2xl font-bold text-gray-900">{summary.totalRentDue.toLocaleString()} UGX</p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
            {summary.totalRentDue > 0 && (
              <button
                onClick={() => handlePaymentClick(PaymentType.RENT, summary.totalRentDue, `Rent Payment - ${vendorName}`)}
                className="mt-3 w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
              >
                Pay Rent
              </button>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tax Due</p>
                <p className="text-2xl font-bold text-gray-900">{summary.totalTaxDue.toLocaleString()} UGX</p>
              </div>
              <Receipt className="h-8 w-8 text-green-600" />
            </div>
            {summary.totalTaxDue > 0 && (
              <button
                onClick={() => handlePaymentClick(PaymentType.TAX, summary.totalTaxDue, `Tax Payment - ${vendorName}`)}
                className="mt-3 w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
              >
                Pay Tax
              </button>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Paid This Month</p>
                <p className="text-2xl font-bold text-gray-900">{summary.totalPaidThisMonth.toLocaleString()} UGX</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overdue Amount</p>
                <p className="text-2xl font-bold text-gray-900">{summary.totalOverdue.toLocaleString()} UGX</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </div>
        </div>
      )}

      {/* Rent Payments */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Rent Payments</h3>
          <p className="text-sm text-gray-600">Monthly rent payment schedule</p>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {rentPayments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${getStatusColor(payment.status)}`}>
                    {getStatusIcon(payment.status)}
                    <span>{payment.status}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Shop {payment.shopNumber}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(payment.periodStart).toLocaleDateString()} - {new Date(payment.periodEnd).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600">Landlord: {payment.landlordName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{payment.amount.toLocaleString()} UGX</p>
                  <p className="text-sm text-gray-600">Due: {new Date(payment.dueDate).toLocaleDateString()}</p>
                  {payment.status === PaymentStatus.PENDING && (
                    <button
                      onClick={() => handlePaymentClick(PaymentType.RENT, payment.amount, `Rent for Shop ${payment.shopNumber}`, payment.contractId)}
                      className="mt-2 text-sm bg-indigo-600 text-white py-1 px-3 rounded hover:bg-indigo-700 transition-colors"
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tax Payments */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Tax Payments</h3>
          <p className="text-sm text-gray-600">VAT and other tax obligations</p>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {taxPayments.map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${getStatusColor(payment.status)}`}>
                    {getStatusIcon(payment.status)}
                    <span>{payment.status}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{payment.taxType} Tax</p>
                    <p className="text-sm text-gray-600">
                      {new Date(payment.periodStart).toLocaleDateString()} - {new Date(payment.periodEnd).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600">Taxable Amount: {payment.taxableAmount.toLocaleString()} UGX</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{payment.amount.toLocaleString()} UGX</p>
                  <p className="text-sm text-gray-600">Due: {new Date(payment.dueDate).toLocaleDateString()}</p>
                  {payment.status === PaymentStatus.PENDING && (
                    <button
                      onClick={() => handlePaymentClick(payment.taxType, payment.amount, `${payment.taxType} Tax Payment`)}
                      className="mt-2 text-sm bg-indigo-600 text-white py-1 px-3 rounded hover:bg-indigo-700 transition-colors"
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Payment History</h3>
          <p className="text-sm text-gray-600">Recent payment transactions</p>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {paymentHistory.slice(0, 10).map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${getStatusColor(payment.status)}`}>
                    {getStatusIcon(payment.status)}
                    <span>{payment.status}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{payment.description}</p>
                    <p className="text-sm text-gray-600">{payment.method} • {payment.reference}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{payment.amount.toLocaleString()} UGX</p>
                  <p className="text-sm text-gray-600">{new Date(payment.paymentDate).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Gateway Modal */}
      {showPaymentGateway && paymentData && (
        <PaymentGateway
          amount={paymentData.amount}
          description={paymentData.description}
          paymentType={paymentData.type}
          vendorId={vendorId}
          contractId={paymentData.contractId}
          onSuccess={handlePaymentSuccess}
          onClose={() => {
            setShowPaymentGateway(false);
            setPaymentData(null);
          }}
        />
      )}
    </div>
  );
};