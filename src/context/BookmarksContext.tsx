import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

export type Collection = { id: string; name: string; projectIds: string[] };

type Ctx = {
  ids: string[];
  collections: Collection[];
  isSaved: (id: string) => boolean;
  toggle: (id: string) => void;
  createCollection: (name: string) => Promise<boolean>;
  toggleInCollection: (collectionId: string, projectId: string) => void;
  removeBookmarks: (ids: string[]) => void;
  refresh: () => Promise<void>;
};

const BookmarksContext = createContext<Ctx>({
  ids: [],
  collections: [],
  isSaved: () => false,
  toggle: () => {},
  createCollection: async () => false,
  toggleInCollection: () => {},
  removeBookmarks: () => {},
  refresh: async () => {},
});

export const BookmarksProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [ids, setIds] = useState<string[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);

  const refresh = useCallback(async () => {
    if (!user) {
      setIds([]);
      setCollections([]);
      return;
    }
    const [b, c, i] = await Promise.all([
      supabase.from('bookmarks').select('project_id').eq('user_id', user.id),
      supabase.from('collections').select('id, name').eq('user_id', user.id).order('created_at', { ascending: true }),
      supabase.from('collection_items').select('collection_id, project_id'),
    ]);
    const items = i.data ?? [];
    setIds((b.data ?? []).map((r: any) => r.project_id as string));
    setCollections(
      (c.data ?? []).map((col: any) => ({
        id: col.id,
        name: col.name,
        projectIds: items.filter((x: any) => x.collection_id === col.id).map((x: any) => x.project_id as string),
      }))
    );
  }, [user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  const saveBookmark = (projectId: string) => {
    if (!user) return;
    supabase
      .from('bookmarks')
      .upsert({ user_id: user.id, project_id: projectId }, { onConflict: 'user_id,project_id', ignoreDuplicates: true })
      .then(({ error }) => { if (error) refresh(); });
  };

  // Removing a bookmark also removes it from every collection
  const toggle = (id: string) => {
    if (!user) return;
    if (ids.includes(id)) {
      setIds(ids.filter((x) => x !== id));
      setCollections(collections.map((c) => ({ ...c, projectIds: c.projectIds.filter((p) => p !== id) })));
      supabase.from('bookmarks').delete().eq('user_id', user.id).eq('project_id', id)
        .then(({ error }) => { if (error) refresh(); });
      supabase.from('collection_items').delete().eq('project_id', id).then(() => {});
    } else {
      setIds([...ids, id]);
      saveBookmark(id);
    }
  };

  // Adding to a collection also saves the project
  const toggleInCollection = (collectionId: string, projectId: string) => {
    if (!user) return;
    const col = collections.find((c) => c.id === collectionId);
    if (!col) return;
    const has = col.projectIds.includes(projectId);

    if (!ids.includes(projectId)) {
      setIds([...ids, projectId]);
      saveBookmark(projectId);
    }
    setCollections(
      collections.map((c) =>
        c.id !== collectionId
          ? c
          : { ...c, projectIds: has ? c.projectIds.filter((p) => p !== projectId) : [...c.projectIds, projectId] }
      )
    );

    if (has) {
      supabase.from('collection_items').delete().eq('collection_id', collectionId).eq('project_id', projectId)
        .then(({ error }) => { if (error) refresh(); });
    } else {
      supabase.from('collection_items').insert({ collection_id: collectionId, project_id: projectId })
        .then(({ error }) => { if (error) refresh(); });
    }
  };

  const createCollection = async (name: string) => {
    const n = name.trim();
    if (!user || !n || collections.some((c) => c.name.toLowerCase() === n.toLowerCase())) return false;
    const { data, error } = await supabase
      .from('collections')
      .insert({ user_id: user.id, name: n })
      .select('id, name')
      .single();
    if (error || !data) return false;
    setCollections((list) => [...list, { id: data.id, name: data.name, projectIds: [] }]);
    return true;
  };

  const removeBookmarks = (removeIds: string[]) => {
    if (!user || removeIds.length === 0) return;
    setIds(ids.filter((x) => !removeIds.includes(x)));
    setCollections(collections.map((c) => ({ ...c, projectIds: c.projectIds.filter((p) => !removeIds.includes(p)) })));
    supabase.from('bookmarks').delete().eq('user_id', user.id).in('project_id', removeIds)
      .then(({ error }) => { if (error) refresh(); });
    supabase.from('collection_items').delete().in('project_id', removeIds).then(() => {});
  };

  return (
    <BookmarksContext.Provider
      value={{ ids, collections, isSaved: (id) => ids.includes(id), toggle, createCollection, toggleInCollection, removeBookmarks, refresh }}
    >
      {children}
    </BookmarksContext.Provider>
  );
};

export const useBookmarks = () => useContext(BookmarksContext);