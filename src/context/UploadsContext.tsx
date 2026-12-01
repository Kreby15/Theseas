import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { removeFiles } from '../lib/storage';
import { useAuth } from './AuthContext';
import { Submission } from '../types';

type NewSubmission = Omit<Submission, 'id' | 'ref' | 'submittedAt' | 'status' | 'reviewedAt' | 'feedback'>;

const toSubmission = (r: any): Submission => ({
  id: r.id,
  ref: r.ref ?? undefined,
  title: r.title,
  authors: r.authors ?? [],
  adviser: r.adviser ?? '',
  year: r.year,
  program: r.program,
  category: r.category,
  keywords: r.keywords ?? [],
  abstract: r.abstract ?? '',
  fileName: r.file_name ?? '',
  fileSize: r.file_size ?? 0,
  filePath: r.file_path ?? undefined,
  submittedAt: r.submitted_at,
  reviewedAt: r.reviewed_at ?? undefined,
  status: r.status,
  feedback: r.review_comment ?? undefined,
});

const toRow = (d: NewSubmission) => ({
  title: d.title,
  authors: d.authors,
  adviser: d.adviser,
  year: d.year,
  program: d.program,
  category: d.category,
  keywords: d.keywords,
  abstract: d.abstract,
  file_path: d.filePath ?? null,
  file_name: d.fileName,
  file_size: d.fileSize,
});

const Ctx = createContext<{
  uploads: Submission[];
  loading: boolean;
  refresh: () => Promise<void>;
  submitUpload: (data: NewSubmission) => Promise<Submission>;
  resubmitUpload: (id: string, data: NewSubmission) => Promise<Submission>;
  cancelUpload: (id: string) => Promise<void>;
  cancelUploads: (ids: string[]) => Promise<void>;
}>({
  uploads: [],
  loading: false,
  refresh: async () => {},
  submitUpload: async () => { throw new Error('UploadsProvider missing'); },
  resubmitUpload: async () => { throw new Error('UploadsProvider missing'); },
  cancelUpload: async () => {},
  cancelUploads: async () => {},
});

export const UploadsProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [uploads, setUploads] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);

  // Load the signed-in user's own submissions (the database only returns rows they own)
  const refresh = useCallback(async () => {
    if (!user) {
      setUploads([]);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('submitted_by', user.id)
      .neq('status', 'archived')
      .order('submitted_at', { ascending: false });
    setUploads((data ?? []).map(toSubmission));
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  const submitUpload = async (d: NewSubmission) => {
    if (!user) throw new Error('Not signed in');
    const { data, error } = await supabase
      .from('projects')
      .insert({ ...toRow(d), submitted_by: user.id })
      .select()
      .single();
    if (error) throw error;
    const sub = toSubmission(data);
    setUploads((list) => [sub, ...list]);
    return sub;
  };

  // Only allowed by the database while the submission is in "revision"
  const resubmitUpload = async (id: string, d: NewSubmission) => {
    const oldPath = uploads.find((u) => u.id === id)?.filePath;
    const { data, error } = await supabase
      .from('projects')
      .update({ ...toRow(d), status: 'pending' })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    if (oldPath && oldPath !== d.filePath) removeFiles([oldPath]).catch(() => {});
    const sub = toSubmission(data);
    setUploads((list) => [sub, ...list.filter((u) => u.id !== id)]);
    return sub;
  };

  // Only pending submissions can be withdrawn; the database enforces it too
  const cancelUploads = async (ids: string[]) => {
    const targets = uploads.filter((u) => ids.includes(u.id) && u.status === 'pending');
    if (!targets.length) return;
    const { data, error } = await supabase
      .from('projects')
      .delete()
      .in('id', targets.map((t) => t.id))
      .eq('status', 'pending')
      .select('id');
    if (error) return;
    const deleted = (data ?? []).map((r: any) => r.id as string);
    const gone = targets.filter((t) => deleted.includes(t.id));
    await removeFiles(gone.map((t) => t.filePath ?? '')).catch(() => {});
    setUploads((list) => list.filter((u) => !deleted.includes(u.id)));
  };

  const cancelUpload = (id: string) => cancelUploads([id]);

  return (
    <Ctx.Provider value={{ uploads, loading, refresh, submitUpload, resubmitUpload, cancelUpload, cancelUploads }}>
      {children}
    </Ctx.Provider>
  );
};

export const useUploads = () => useContext(Ctx);