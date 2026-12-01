import { supabase } from './supabase';

// Reads the picked file into bytes and stores it in the user's own folder of the private bucket
export async function uploadPdf(userId: string, uri: string): Promise<string> {
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.pdf`;
  const bytes = await fetch(uri).then((res) => res.arrayBuffer());
  if (bytes.byteLength === 0) throw new Error('The selected file is empty.');

  const { error } = await supabase.storage
    .from('documents')
    .upload(path, bytes, { contentType: 'application/pdf' });
  if (error) throw error;
  return path;
}

// A temporary link (one hour by default) to open a private file
export async function signedUrl(path: string, seconds = 3600): Promise<string> {
  const { data, error } = await supabase.storage.from('documents').createSignedUrl(path, seconds);
  if (error || !data) throw error ?? new Error('Could not create a link.');
  return data.signedUrl;
}

export async function removeFiles(paths: string[]) {
  const list = paths.filter(Boolean);
  if (list.length) await supabase.storage.from('documents').remove(list);
}