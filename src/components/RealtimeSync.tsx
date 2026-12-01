import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { useUploads } from '../context/UploadsContext';
import { useAccess } from '../context/AccessContext';
import { useProjects } from '../context/ProjectsContext';

export default function RealtimeSync() {
  const { user } = useAuth();
  const { refresh: refreshNotifications } = useNotifications();
  const { refresh: refreshUploads } = useUploads();
  const { refresh: refreshAccess } = useAccess();
  const { refresh: refreshProjects } = useProjects();

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`live-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        () => refreshNotifications()
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        refreshUploads();
        refreshProjects();
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'access_requests', filter: `user_id=eq.${user.id}` },
        () => refreshAccess()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, refreshNotifications, refreshUploads, refreshAccess, refreshProjects]);

  return null;
}