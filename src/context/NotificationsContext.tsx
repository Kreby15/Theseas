import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  projectId?: string;
  kind: string;
  read: boolean;
  createdAt: string;
};

const toNotification = (r: any): AppNotification => ({
  id: r.id,
  title: r.title,
  body: r.body ?? '',
  projectId: r.project_id ?? undefined,
  kind: r.kind ?? 'general',
  read: r.read,
  createdAt: r.created_at,
});

const Ctx = createContext<{
  notifications: AppNotification[];
  unread: number;
  loading: boolean;
  refresh: () => Promise<void>;
  markRead: (id: string) => void;
  markAllRead: () => void;
}>({
  notifications: [],
  unread: 0,
  loading: false,
  refresh: async () => {},
  markRead: () => {},
  markAllRead: () => {},
});

export const NotificationsProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    setNotifications((data ?? []).map(toNotification));
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  // Check again whenever the app returns to the foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const markRead = (id: string) => {
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    supabase.from('notifications').update({ read: true }).eq('id', id).then(() => {});
  };

  const markAllRead = () => {
    if (!user) return;
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));
    supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false).then(() => {});
  };

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <Ctx.Provider value={{ notifications, unread, loading, refresh, markRead, markAllRead }}>
      {children}
    </Ctx.Provider>
  );
};

export const useNotifications = () => useContext(Ctx);