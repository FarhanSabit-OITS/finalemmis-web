import React, { useState, useEffect } from 'react';
import { Bell, Check, Info, AlertTriangle, XCircle, Trash2, CheckCircle2 } from 'lucide-react';
import { Notification } from '../types';
import { ApiService } from '../services/api';
import { useSocket } from './SocketProvider';

export const NotificationCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [processingNotificationId, setProcessingNotificationId] = useState<string | null>(null);
  const [processingAction, setProcessingAction] = useState<'approve' | 'reject' | null>(null);
  
  const { socket, connected } = useSocket();

  const fetchNotifications = async () => {
    try {
      const response = await ApiService.notifications.getAll();
      if (response.data.success) {
        // Map backend notification to frontend type if needed
        const mapped = response.data.data.map((n: any) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          type: n.priority === 'HIGH' ? 'ERROR' : (n.type === 'REVENUE_RISK' ? 'REVENUE' : (n.type === 'COMPLIANCE_RISK' ? 'COMPLIANCE' : (n.type === 'REGISTRATION_APPROVAL' ? 'INFO' : 'SUCCESS'))),
          timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: n.isRead,
          data: n.data // Keep raw data for actions
        }));
        setNotifications(mapped);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // Polling backup 60s
    return () => clearInterval(interval);
  }, []);

  // Listen for real-time WebSocket notifications
  useEffect(() => {
    if (socket) {
      const handleNewNotification = (notification: any) => {
        // Play subtle sound or show toast in a real app
        // Avoid map duplicate if possible
        const mapped = {
          id: notification.id,
          title: notification.title,
          message: notification.message,
          type: notification.priority === 'HIGH' ? 'ERROR' : (notification.type === 'REVENUE_RISK' ? 'REVENUE' : (notification.type === 'COMPLIANCE_RISK' ? 'COMPLIANCE' : (notification.type === 'REGISTRATION_APPROVAL' ? 'INFO' : 'SUCCESS'))),
          timestamp: new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: notification.isRead,
          data: notification.data
        };
        setNotifications(prev => [mapped, ...prev]);
      };

      socket.on('new_notification', handleNewNotification);

      return () => {
        socket.off('new_notification', handleNewNotification);
      };
    }
  }, [socket]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleApprove = async (id: string, registrantId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProcessingNotificationId(id);
    setProcessingAction('approve');
    try {
      await ApiService.superadmin.approveVendor(registrantId);
      await ApiService.notifications.markAsRead(id);
      setNotifications(notifications.filter(n => n.id !== id));
      alert("Registration approved successfully!");
    } catch (err: any) {
      alert("Approval failed: " + (err.response?.data?.message || "Unknown error"));
    } finally {
      setProcessingNotificationId(null);
      setProcessingAction(null);
    }
  };

  const handleReject = async (id: string, registrantId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProcessingNotificationId(id);
    setProcessingAction('reject');
    try {
      await ApiService.superadmin.rejectVendor(registrantId);
      await ApiService.notifications.markAsRead(id);
      setNotifications(notifications.filter(n => n.id !== id));
      alert("Registration rejected successfully!");
    } catch (err: any) {
      alert("Rejection failed: " + (err.response?.data?.message || "Unknown error"));
    } finally {
      setProcessingNotificationId(null);
      setProcessingAction(null);
    }
  };

  const markRead = async (id: string) => {
    try {
      await ApiService.notifications.markAsRead(id);
      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const toggleOpen = () => setIsOpen(!isOpen);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS': return <Check size={14} className="text-green-600" />;
      case 'WARNING': return <AlertTriangle size={14} className="text-amber-600" />;
      case 'ERROR': return <XCircle size={14} className="text-red-600" />;
      case 'REVENUE': return <Wallet size={14} className="text-rose-600" />;
      case 'COMPLIANCE': return <ShieldCheck size={14} className="text-indigo-600" />;
      default: return <Info size={14} className="text-blue-600" />;
    }
  };

  const getTypeBg = (type: string) => {
    switch (type) {
      case 'SUCCESS': return 'bg-green-100';
      case 'WARNING': return 'bg-amber-100';
      case 'ERROR': return 'bg-red-100';
      case 'REVENUE': return 'bg-rose-100';
      case 'COMPLIANCE': return 'bg-indigo-100';
      default: return 'bg-blue-100';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={toggleOpen}
        className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-50 animate-in fade-in slide-in-from-top-2 overflow-hidden">
            <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-sm text-slate-800 tracking-tight">Activity Feed</h3>
              <div className="flex gap-2">
                <button onClick={fetchNotifications} className="text-[10px] font-bold text-blue-600 hover:underline">Refresh</button>
                <button onClick={clearAll} className="text-[10px] font-bold text-slate-400 hover:text-red-600">Clear</button>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No new activity
                </div>
              ) : (
                notifications.map((n: any) => (
                  <div
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    className={`p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors flex gap-3 relative group cursor-pointer ${!n.read ? 'bg-indigo-50/30' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${getTypeBg(n.type)}`}>
                      {getTypeIcon(n.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className={`text-[13px] ${!n.read ? 'font-black text-slate-900' : 'font-medium text-slate-600'}`}>{n.title}</h4>
                        <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap ml-2">{n.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>

                      {/* Approval UI for Registration Notifications */}
                      {n.data?.registrantId && !n.read && (
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={(e) => handleApprove(n.id, n.data.registrantId, e)}
                            disabled={processingNotificationId === n.id}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all"
                          >
                            <CheckCircle2 size={12} /> {processingNotificationId === n.id && processingAction === 'approve' ? 'Processing...' : 'Approve Access'}
                          </button>
                          <button
                            onClick={(e) => handleReject(n.id, n.data.registrantId, e)}
                            disabled={processingNotificationId === n.id}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all"
                          >
                            <XCircle size={12} /> {processingNotificationId === n.id && processingAction === 'reject' ? 'Processing...' : 'Reject Access'}
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); markRead(n.id); }}
                            className="px-3 py-1.5 bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg text-[10px] font-bold uppercase"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
