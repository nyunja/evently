import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import api from '../services/api';
import { useUser } from './UserContext';
import { Ticket, Calendar, Info, X } from 'lucide-react';

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'booking' | 'event' | 'system';
  is_read: boolean;
  created_at: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  toast: Notification | null;
  setToast: (toast: Notification | null) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [toast, setToast] = useState<Notification | null>(null);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  }, [user]);

  const markAsRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setToast(null);
      return;
    }

    fetchNotifications();

    let socket: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;
    let attempts = 0;

    const connectWS = () => {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      const apiBase = api.defaults.baseURL || 'http://localhost:5000/api';
      const wsBase = apiBase
        .replace(/^http:\/\//, 'ws://')
        .replace(/^https:\/\//, 'wss://')
        .replace(/\/api$/, '');

      const wsUrl = `${wsBase}?token=${encodeURIComponent(token)}`;

      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        attempts = 0;
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'notification') {
            const newNotif = payload.data as Notification;
            setNotifications(prev => [newNotif, ...prev]);
            setToast(newNotif);
          }
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      socket.onclose = (e) => {
        if (e.code !== 1000) {
          const delay = Math.min(1000 * Math.pow(2, attempts), 30000);
          attempts += 1;
          reconnectTimeout = setTimeout(connectWS, delay);
        }
      };

      socket.onerror = () => {
        socket?.close();
      };
    };

    connectWS();

    return () => {
      if (socket) {
        socket.close(1000, 'User logged out or component unmounted');
      }
      clearTimeout(reconnectTimeout);
    };
  }, [user, fetchNotifications]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        toast,
        setToast,
      }}
    >
      {children}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-100 flex items-stretch overflow-hidden animate-slide-in pointer-events-auto">
          <div
            className={`w-2 ${
              toast.type === 'booking'
                ? 'bg-emerald-500'
                : toast.type === 'event'
                ? 'bg-amber-500'
                : 'bg-blue-500'
            }`}
          />
          
          <div className="p-4 flex-1 flex items-start space-x-3">
            <div
              className={`p-2 rounded-xl mt-0.5 ${
                toast.type === 'booking'
                  ? 'bg-emerald-50 text-emerald-600'
                  : toast.type === 'event'
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-blue-50 text-blue-600'
              }`}
            >
              {toast.type === 'booking' ? (
                <Ticket className="w-5 h-5" />
              ) : toast.type === 'event' ? (
                <Calendar className="w-5 h-5" />
              ) : (
                <Info className="w-5 h-5" />
              )}
            </div>

            <div className="flex-1 min-w-0 cursor-pointer" onClick={() => markAsRead(toast.id)}>
              <p className="text-sm font-semibold text-gray-900 truncate">{toast.title}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{toast.message}</p>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                setToast(null);
              }}
              className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
};
