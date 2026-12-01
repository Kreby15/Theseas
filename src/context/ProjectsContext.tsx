import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { Project } from '../types';

const toProject = (r: any, views: number): Project => ({
  id: r.id,
  title: r.title,
  authors: r.authors ?? [],
  adviser: r.adviser ?? '',
  year: r.year,
  category: r.category,
  program: r.program,
  keywords: r.keywords ?? [],
  abstract: r.abstract ?? '',
  views,
  accessStatus: 'locked', // the real status comes from the user's requests (AccessContext)
  filePath: r.file_path ?? undefined,
});

const Ctx = createContext<{
  projects: Project[];
  loading: boolean;
  refresh: () => Promise<void>;
  logView: (projectId: string) => void;
}>({ projects: [], loading: false, refresh: async () => {}, logView: () => {} });

export const ProjectsProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setProjects([]);
      return;
    }
    setLoading(true);
    const [rows, counts] = await Promise.all([
      supabase.from('projects').select('*').eq('status', 'approved').order('submitted_at', { ascending: false }),
      supabase.rpc('project_view_counts'),
    ]);
    const views = new Map<string, number>(
      (counts.data ?? []).map((c: any) => [c.project_id as string, Number(c.views)])
    );
    setProjects((rows.data ?? []).map((r: any) => toProject(r, views.get(r.id) ?? 0)));
    setLoading(false);
  }, [user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  // Feeds the admin dashboard's "most viewed" list
  const logView = (projectId: string) => {
    if (!user) return;
    supabase.from('project_views').insert({ project_id: projectId, user_id: user.id }).then(() => {});
  };

  return (
    <Ctx.Provider value={{ projects, loading, refresh, logView }}>{children}</Ctx.Provider>
  );
};

export const useProjects = () => useContext(Ctx);