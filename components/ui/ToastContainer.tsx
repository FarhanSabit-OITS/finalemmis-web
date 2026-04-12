import React from 'react';
import { useNotifications, Notification } from '../NotificationProvider';
import { 
  Bell, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  ShieldAlert, 
  Loader2,
  X,
  ExternalLink
} from 'lucide-react';

const Toast: React.FC<{ notification: Notification }> = ({ notification }) => {
  const { removeToast, dismissNotification } = useNotifications();

  const getIcon = () => {
    switch (notification.type) {
      case 'SUCCESS': return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case 'WARNING': return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'ERROR':   return <XCircle className="w-5 h-5 text-rose-400" />;
      case 'SECURITY': return <ShieldAlert className="w-5 h-5 text-purple-400 animate-pulse" />;
      case 'BATCH':    return <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />;
      default:        return <Bell className="w-5 h-5 text-blue-400" />;
    }
  };

  const getVariantStyles = () => {
    switch (notification.priority) {
      case 'CRITICAL': return 'border-l-4 border-rose-600 bg-rose-950/40 text-rose-100';
      case 'HIGH':     return 'border-l-4 border-amber-600 bg-amber-950/40 text-amber-100';
      default:        return 'border-l-4 border-blue-600 bg-slate-900/90 text-slate-100';
    }
  };

  return (
    <div className={`
      relative w-96 mb-3 p-4 rounded-lg shadow-2xl backdrop-blur-md 
      flex flex-col gap-2 transition-all duration-500 animate-in slide-in-from-right
      ${getVariantStyles()}
    `}>
      <div className="flex items-start gap-3">
        <div className="mt-1">{getIcon()}</div>
        <div className="flex-1">
          <h4 className="font-bold text-sm tracking-wide uppercase">
            {notification.title}
            {notification.priority === 'CRITICAL' && <span className="ml-2 text-[10px] bg-rose-600 text-white px-1.5 py-0.5 rounded">URGENT</span>}
          </h4>
          <p className="text-sm opacity-90 leading-tight mt-1">{notification.message}</p>
        </div>
        {!notification.requiresDismissal ? (
          <button 
            onClick={() => removeToast(notification.id)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        ) : (
          <button 
            onClick={() => dismissNotification(notification.id)}
            className="bg-white/10 hover:bg-white/20 text-xs px-2 py-1 rounded transition-all uppercase font-bold"
          >
            Dismiss
          </button>
        )}
      </div>

      {notification.actionUrl && (
        <a 
          href={notification.actionUrl}
          className="flex items-center gap-1 text-xs text-blue-400 hover:underline mt-1"
        >
          <ExternalLink size={12} /> View Details
        </a>
      )}
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { activeToasts } = useNotifications();

  return (
    <div className="fixed top-24 right-6 z-[9999] flex flex-col items-end pointer-events-none">
      <div className="pointer-events-auto flex flex-col items-end">
        {activeToasts.map((toast) => (
          <Toast key={toast.id} notification={toast} />
        ))}
      </div>
    </div>
  );
};
