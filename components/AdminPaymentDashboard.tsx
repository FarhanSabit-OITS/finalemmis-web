import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, AlertTriangle, DollarSign, Calendar, Bell, Download, Mail } from 'lucide-react';
import { ApiService } from '../services/api';
import { AdminPaymentCollections, OutstandingPayment, PaymentType } from '../types';

export const AdminPaymentDashboard: React.FC = () => {
  const [collections, setCollections] = useState<AdminPaymentCollections | null>(null);
  const [outstandingPayments, setOutstandingPayments] = useState<OutstandingPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month'>('month');

  useEffect(() => {
    loadPaymentData();
  }, [selectedPeriod]);

  const loadPaymentData = async () => {
    try {
      setLoading(true);
      const [collectionsRes, outstandingRes] = await Promise.all([
        ApiService.payments.getAdminCollections(),
        ApiService.payments.getOutstandingPayments()
      ]);

      setCollections(collectionsRes.data.data);
      setOutstandingPayments(outstandingRes.data.data);
    } catch (error) {
      console.error('Error loading admin payment data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendReminder = async (payment: OutstandingPayment) => {
    try {
      await ApiService.payments.sendPaymentReminder({
        vendorId: payment.vendorId,
        paymentType: payment.paymentType,
        amount: payment.amountDue
      });
      // Refresh data
      loadPaymentData();
      alert('Payment reminder sent successfully!');
    } catch (error) {
      console.error('Error sending reminder:', error);
      alert('Failed to send reminder. Please try again.');
    }
  };

  const exportReport = () => {
    // In a real implementation, this would generate and download a CSV/PDF report
    alert('Report export functionality would be implemented here');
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
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Administration</h2>
            <p className="text-gray-600">Monitor collections, track outstanding payments, and manage vendor finances</p>
          </div>
          <div className="flex space-x-3">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
            <button
              onClick={exportReport}
              className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
            >
              <Download size={16} />
              <span>Export Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      {collections && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">{collections.totalRevenue.toLocaleString()} UGX</p>
                <p className="text-sm text-green-600">+{collections.monthlyRevenue.toLocaleString()} this month</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Collection Rate</p>
                <p className="text-2xl font-bold text-gray-900">{collections.collectionRate.toFixed(1)}%</p>
                <p className="text-sm text-gray-600">of expected payments</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Payments</p>
                <p className="text-2xl font-bold text-gray-900">{collections.pendingPayments.toLocaleString()}</p>
                <p className="text-sm text-yellow-600">awaiting payment</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overdue Payments</p>
                <p className="text-2xl font-bold text-gray-900">{collections.overduePayments.toLocaleString()}</p>
                <p className="text-sm text-red-600">require attention</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </div>
        </div>
      )}

      {/* Top Paying Vendors */}
      {collections && collections.topPayingVendors.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Top Performing Vendors</h3>
            <p className="text-sm text-gray-600">Vendors with highest payment contributions</p>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {collections.topPayingVendors.map((vendor, index) => (
                <div key={vendor.vendorId} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{vendor.vendorName}</p>
                      <p className="text-sm text-gray-600">Vendor ID: {vendor.vendorId}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{vendor.totalPaid.toLocaleString()} UGX</p>
                    <p className="text-sm text-gray-600">Total Paid</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Outstanding Payments */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Outstanding Payments</h3>
          <p className="text-sm text-gray-600">Payments that are overdue or pending</p>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {outstandingPayments.map((payment) => (
              <div key={`${payment.vendorId}-${payment.paymentType}`} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`w-3 h-3 rounded-full ${payment.daysOverdue > 0 ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                  <div>
                    <p className="font-medium text-gray-900">{payment.vendorName}</p>
                    <p className="text-sm text-gray-600">Shop {payment.shopNumber} • {payment.paymentType}</p>
                    <p className="text-sm text-gray-600">
                      Due: {new Date(payment.dueDate).toLocaleDateString()}
                      {payment.daysOverdue > 0 && (
                        <span className="text-red-600 ml-2">({payment.daysOverdue} days overdue)</span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{payment.amountDue.toLocaleString()} UGX</p>
                    <p className="text-sm text-gray-600">Amount Due</p>
                  </div>
                  <button
                    onClick={() => handleSendReminder(payment)}
                    className="flex items-center space-x-2 bg-orange-600 text-white px-3 py-2 rounded-md hover:bg-orange-700 transition-colors text-sm"
                    disabled={!!payment.lastReminderSent}
                  >
                    <Mail size={14} />
                    <span>{payment.lastReminderSent ? 'Sent' : 'Remind'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Payment Activity */}
      {collections && collections.recentPayments.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">Recent Payment Activity</h3>
            <p className="text-sm text-gray-600">Latest payment transactions across the market</p>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {collections.recentPayments.slice(0, 10).map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                      <DollarSign size={16} />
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
      )}
    </div>
  );
};