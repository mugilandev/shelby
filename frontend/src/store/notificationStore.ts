import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type NotifType = 'troubleshoot' | 'export' | 'import' | 'prediction' | 'device' | 'info' | 'warning';

export interface AppNotification {
  id: string;
  type: NotifType;
  title: string;
  message: string;
  timestamp: string; // ISO string
  read: boolean;
}

interface NotificationState {
  notifications: AppNotification[];
  addNotification: (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  clearAll: () => void;
  unreadCount: () => number;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],

      addNotification: (notif) => {
        const newNotif: AppNotification = {
          ...notif,
          id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
          read: false,
        };
        set(state => ({
          notifications: [newNotif, ...state.notifications].slice(0, 50), // keep max 50
        }));
      },

      markAllRead: () =>
        set(state => ({
          notifications: state.notifications.map(n => ({ ...n, read: true })),
        })),

      markRead: (id) =>
        set(state => ({
          notifications: state.notifications.map(n =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      clearAll: () => set({ notifications: [] }),

      unreadCount: () => get().notifications.filter(n => !n.read).length,
    }),
    {
      name: 'predictx-notifications',
    }
  )
);

// ─── Helper function – call this anywhere ───────────────────────────────────

export function pushNotification(notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) {
  useNotificationStore.getState().addNotification(notif);
}
