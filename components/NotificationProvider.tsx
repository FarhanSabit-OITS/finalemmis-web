import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from './SocketProvider';
import { api } from '../services/api';

/**
 * Premium Notification Types
 */
export type NotificationType = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'SECURITY' | 'BATCH';
export type NotificationPriority = 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Notification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  isRead: boolean;
  requiresDismissal: boolean;
  dismissedAt?: string;
  createdAt: string;
  actionUrl?: string;
  data?: any;
}

interface NotificationContextType {
  notifications: Notification[];
  activeToasts: Notification[];
  unreadCount: number;
  addNotification: (notification: Partial<Notification>) => void;
  removeToast: (id: string) => void;
  markAsRead: (id: string) => Promise<void>;
  dismissNotification: (id: string) => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within a NotificationProvider');
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeToasts, setActiveToasts] = useState<Notification[]>([]);
  const { socket } = useSocket();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load notification sound
  useEffect(() => {
    // Using a subtle premium alert sound
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
    audioRef.current.volume = 0.4;
  }, []);

  const playAlert = useCallback((priority: NotificationPriority) => {
    if ((priority === 'HIGH' || priority === 'CRITICAL') && audioRef.current) {
      audioRef.current.play().catch(e => console.warn('Audio playback failed:', e));
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const response = await api.get('/notifications');
      if (response.data.success) {
        setNotifications(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  }, []);

  const addNotification = useCallback((notif: Partial<Notification>) => {
    const fullNotif = {
      id: notif.id || Math.random().toString(36).substr(2, 9),
      type: notif.type || 'INFO',
      priority: notif.priority || 'MEDIUM',
      title: notif.title || 'New Notification',
      message: notif.message || '',
      isRead: false,
      requiresDismissal: notif.requiresDismissal || false,
      createdAt: notif.createdAt || new Date().toISOString(),
      ...notif
    } as Notification;

    // Add to toasts if it's a new real-time event
    setActiveToasts(prev => [fullNotif, ...prev]);
    
    // Add to list if not already there (for historical view)
    setNotifications(prev => {
      const exists = prev.find(n => n.id === fullNotif.id);
      if (exists) return prev;
      return [fullNotif, ...prev];
    });

    playAlert(fullNotif.priority);

    // Auto-remove non-persistent toasts after 8 seconds
    if (!fullNotif.requiresDismissal && fullNotif.priority !== 'CRITICAL') {
      setTimeout(() => {
        removeToast(fullNotif.id);
      }, 8000);
    }
  }, [playAlert]);

  const removeToast = useCallback((id: string) => {
    setActiveToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const dismissNotification = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/dismiss`);
      setNotifications(prev => prev.filter(n => n.id !== id));
      setActiveToasts(prev => prev.filter(t => t.id !== id));
    } catch (error) {
      console.error('Failed to dismiss notification:', error);
    }
  };

  // Socket listeners
  useEffect(() => {
    if (!socket) return;

    const handleNewNotif = (notif: Notification) => {
      addNotification(notif);
    };

    socket.on('new_notification', handleNewNotif);
    socket.on('market_notification', handleNewNotif);
    socket.on('role_notification', handleNewNotif);
    socket.on('system_notification', handleNewNotif);

    return () => {
      socket.off('new_notification', handleNewNotif);
      socket.off('market_notification', handleNewNotif);
      socket.off('role_notification', handleNewNotif);
      socket.off('system_notification', handleNewNotif);
    };
  }, [socket, addNotification]);

  // Initial load
  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      activeToasts,
      unreadCount,
      addNotification,
      removeToast,
      markAsRead,
      dismissNotification,
      refreshNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
