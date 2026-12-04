import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { applyContent, type Content } from '../lib/content';
import { api, prepareFile, type AdminState } from './api';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface Ctx {
  draft: Content;
  dirty: boolean;
  status: SaveStatus;
  publishedAt: string | null;
  update: (fn: (d: Content) => Content) => void;
  setImage: (slot: string, url: string | null) => void;
  upload: (slot: string, file: File) => Promise<void>;
  flush: () => Promise<void>;
  publish: () => Promise<void>;
  discard: () => Promise<void>;
  error: string;
  clearError: () => void;
}
const C = createContext<Ctx | null>(null);
export const useAdmin = () => {
  const c = useContext(C);
  if (!c) throw new Error('useAdmin outside AdminProvider');
  return c;
};

export function AdminProvider({ initial, children }: { initial: AdminState; children: ReactNode }) {
  const [draft, setDraft] = useState<Content>(initial.draft);
  const [published, setPublished] = useState<Content>(initial.published);
  const [publishedAt, setPublishedAt] = useState(initial.publishedAt);
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [error, setError] = useState('');
  const latest = useRef(draft);
  const savedJson = useRef(JSON.stringify(initial.draft));
  const timer = useRef<number>();
  const chain = useRef<Promise<void>>(Promise.resolve());

  // make the site's own components render the draft inside the admin (thumbnails, artwork)
  applyContent(draft);

  const save = useCallback(() => {
    chain.current = chain.current.then(async () => {
      const body = latest.current;
      const json = JSON.stringify(body);
      if (json === savedJson.current) { setStatus((s) => (s === 'saving' ? 'saved' : s)); return; }
      setStatus('saving');
      try {
        await api.saveDraft(body);
        savedJson.current = json;
        setStatus('saved');
      } catch (e) {
        setStatus('error');
        setError(e instanceof Error ? e.message : 'Could not save');
      }
    });
    return chain.current;
  }, []);

  const commit = useCallback((next: Content) => {
    latest.current = next;
    setDraft(next);
    setStatus('saving');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { void save(); }, 600);
  }, [save]);

  const update = useCallback((fn: (d: Content) => Content) => commit(fn(latest.current)), [commit]);

  const setImage = useCallback((slot: string, url: string | null) => {
    update((d) => {
      const images = { ...d.images };
      if (url) images[slot] = url; else delete images[slot];
      return { ...d, images };
    });
  }, [update]);

  const upload = useCallback(async (slot: string, file: File) => {
    setError('');
    try {
      const blob = await prepareFile(file);
      const res = await api.upload(blob);
      setImage(slot, res.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    }
  }, [setImage]);

  const flush = useCallback(async () => { window.clearTimeout(timer.current); await save(); }, [save]);

  const publish = useCallback(async () => {
    await flush();
    try {
      const r = await api.publish();
      setPublished(latest.current);
      setPublishedAt(r.publishedAt);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not publish'); }
  }, [flush]);

  const discard = useCallback(async () => {
    try {
      window.clearTimeout(timer.current);
      const r = await api.discard();
      latest.current = r.draft;
      savedJson.current = JSON.stringify(r.draft);
      setDraft(r.draft);
      setStatus('saved');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not discard'); }
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (status === 'saving') { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [status]);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(published), [draft, published]);
  const value = useMemo<Ctx>(() => ({
    draft, dirty, status, publishedAt, update, setImage, upload, flush, publish, discard, error, clearError: () => setError(''),
  }), [draft, dirty, status, publishedAt, update, setImage, upload, flush, publish, discard, error]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
