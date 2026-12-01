import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { AccessRequest, AccessStatus, Project } from '../types';

export const DEFAULT_DECLINE_REASON =
  "Please include your research purpose and advisor's endorsement in your next request.";

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

const toRequest = (r: any): AccessRequest => {
  const expired = r.status === 'approved' && r.expires_at && new Date(r.expires_at) <= new Date();
  return {
    id: r.id,
    ref: r.ref ?? undefined,
    projectId: r.project_id,
    purpose: r.purpose,
    message: r.message ?? '',
    // Access that has ended shows as declined, and the person can request again
    status: expired ? 'declined' : r.status,
    submittedAt: r.created_at,
    decidedAt: r.decided_at ?? undefined,
    reason: expired ? 'Your access has ended. You can request it again.' : r.reason ?? undefined,
    expiresAt: r.expires_at ?? undefined,
  };
};

type Ctx = {
  requests: AccessRequest[]; // visible requests (cancelled ones are hidden)
  loading: boolean;
  refresh: () => Promise<void>;
  statusFor: (p: Project) => AccessStatus;
  requestFor: (projectId: string) => AccessRequest | undefined;
  submitRequest: (projectId: string, purpose: string, message: string) => Promise<AccessRequest>;
  cancelRequest: (requestId: string) => Promise<void>;
  cancelRequests: (requestIds: string[]) => Promise<void>;
};

const AccessContext = createContext<Ctx>({
  requests: [],
  loading: false,
  refresh: async () => {},
  statusFor: () => 'locked',
  requestFor: () => undefined,
  submitRequest: async () => { throw new Error('AccessProvider missing'); },
  cancelRequest: async () => {},
  cancelRequests: async () => {},
});

export const AccessProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [all, setAll] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setAll([]);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('access_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setAll((data ?? []).map(toRequest));
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  const requests = useMemo(() => all.filter((r) => r.status !== 'cancelled'), [all]);

  // Newest request first, so find() returns the latest one for a project
  const requestFor = (projectId: string) => all.find((r) => r.projectId === projectId);

  const statusFor = (p: Project): AccessStatus => {
    const r = requestFor(p.id);
    if (!r || r.status === 'cancelled') return 'locked';
    return r.status;
  };

  const submitRequest = async (projectId: string, purpose: string, message: string) => {
    if (!user) throw new Error('Not signed in');
    const { data, error } = await supabase
      .from('access_requests')
      .insert({ project_id: projectId, user_id: user.id, purpose, message })
      .select()
      .single();
    if (error) throw error;
    const req = toRequest(data);
    setAll((list) => [req, ...list]);
    return req;
  };

  // Only pending requests can be cancelled; the database enforces it as well
  const cancelRequests = async (requestIds: string[]) => {
    const { data, error } = await supabase
      .from('access_requests')
      .update({ status: 'cancelled' })
      .in('id', requestIds)
      .eq('status', 'pending')
      .select('id');
    if (error) return;
    const done = (data ?? []).map((r: any) => r.id as string);
    setAll((list) => list.map((r) => (done.includes(r.id) ? { ...r, status: 'cancelled' as const } : r)));
  };

  const cancelRequest = (requestId: string) => cancelRequests([requestId]);

  return (
    <AccessContext.Provider
      value={{ requests, loading, refresh, statusFor, requestFor, submitRequest, cancelRequest, cancelRequests }}
    >
      {children}
    </AccessContext.Provider>
  );
};

export const useAccess = () => useContext(AccessContext);