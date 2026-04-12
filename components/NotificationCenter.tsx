import { Bell, Check, Info, AlertTriangle, XCircle, ShieldAlert, Loader2, CheckCircle2, ExternalLink } from 'lucide-react';
import { useNotifications } from './NotificationProvider';
import { ApiService } from '../services/api';

export const NotificationCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    dismissNotification, 
    refreshNotifications 
  } = useNotifications();
  
  const [processingNotificationId, setProcessingNotificationId] = useState<string | null>(null);
  const [processingAction, setProcessingAction] = useState<'approve' | 'reject' | null>(null);

  const handleApprove = async (id: string, registrantId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProcessingNotificationId(id);
    setProcessingAction('approve');
    try {
      await ApiService.superadmin.approveVendor(registrantId);
      await markAsRead(id);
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
      await markAsRead(id);
      alert("Registration rejected successfully!");
    } catch (err: any) {
      alert("Rejection failed: " + (err.response?.data?.message || "Unknown error"));
    } finally {
      setProcessingNotificationId(null);
      setProcessingAction(null);
    }
  };

  const toggleOpen = () => setIsOpen(!isOpen);

  const getTypeIcon = (type: string, priority: string) => {
    if (priority === 'CRITICAL') return <ShieldAlert size={14} className="text-rose-600 animate-pulse" />;
    
    switch (type) {
      case 'SUCCESS': return <Check size={14} className="text-emerald-600" />;
      case 'WARNING': return <AlertTriangle size={14} className="text-amber-600" />;
      case 'ERROR':   return <XCircle size={14} className="text-rose-600" />;
      case 'SECURITY': return <ShieldAlert size={14} className="text-purple-600" />;
      case 'BATCH':    return <Loader2 size={14} className="text-blue-600 animate-spin" />;
      default:        return <Info size={14} className="text-blue-600" />;
    }
  };

  const getTypeBg = (type: string, priority: string) => {
    if (priority === 'CRITICAL') return 'bg-rose-100 ring-1 ring-rose-200';
    
    switch (type) {
      case 'SUCCESS': return 'bg-emerald-100';
      case 'WARNING': return 'bg-amber-100';
      case 'ERROR':   return 'bg-rose-100';
      case 'SECURITY': return 'bg-purple-100';
      case 'BATCH':    return 'bg-blue-100';
      default:        return 'bg-blue-100';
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
              <h3 className="font-bold text-sm text-slate-800 tracking-tight flex items-center gap-2">
                Activity Feed
                {unreadCount > 0 && <span className="bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
              </h3>
              <div className="flex gap-2">
                <button onClick={refreshNotifications} className="text-[10px] font-bold text-blue-600 hover:underline">Refresh</button>
              </div>
            </div>

            <div className="max-h-[32rem] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-12 text-center">
                  <Bell className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-slate-400 text-xs">No activity history</p>
                </div>
              ) : (
                notifications.map((n: any) => (
                  <div
                    key={n.id}
                    onClick={() => !n.isRead && markAsRead(n.id)}
                    className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors flex gap-3 relative group cursor-pointer ${!n.isRead ? 'bg-blue-50/30' : ''}`}
                  >
                    <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${getTypeBg(n.type, n.priority)}`}>
                      {getTypeIcon(n.type, n.priority)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className={`text-[13px] leading-tight truncate ${!n.isRead ? 'font-black text-slate-900' : 'font-medium text-slate-600'}`}>
                          {n.title}
                        </h4>
                        <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed line-clamp-2">{n.message}</p>

                      {n.actionUrl && (
                        <a 
                          href={n.actionUrl}
                          className="flex items-center gap-1 text-[10px] text-blue-600 hover:underline mt-2 font-bold"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink size={10} /> View details
                        </a>
                      )}

                      {/* Approval UI for Registration & Persistent Actions */}
                      {n.data?.registrantId && !n.isRead && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            onClick={(e) => handleApprove(n.id, n.data.registrantId, e)}
                            disabled={processingNotificationId === n.id}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all"
                          >
                            <CheckCircle2 size={12} /> {processingNotificationId === n.id && processingAction === 'approve' ? 'Processing...' : 'Approve'}
                          </button>
                          <button
                            onClick={(e) => handleReject(n.id, n.data.registrantId, e)}
                            disabled={processingNotificationId === n.id}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all"
                          >
                            <XCircle size={12} /> {processingNotificationId === n.id && processingAction === 'reject' ? 'Processing...' : 'Reject'}
                          </button>
                        </div>
                      )}

                      {n.requiresDismissal && (
                        <div className="mt-3">
                          <button
                            onClick={(e) => { e.stopPropagation(); dismissNotification(n.id); }}
                            className="px-3 py-1.5 bg-slate-900 text-white hover:bg-black rounded-lg text-[10px] font-black uppercase tracking-wider transition-all"
                          >
                            Clear Alert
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
