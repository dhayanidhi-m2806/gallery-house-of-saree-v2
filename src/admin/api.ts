import type { Content } from '../lib/content';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function call<T>(method: string, url: string, body?: BodyInit | null, headers: Record<string, string> = {}): Promise<T> {
  const res = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: { 'X-Requested-With': 'gallery-admin', ...headers },
    body,
  });
  let data: unknown = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string } | null)?.error ?? `Request failed (${res.status})`);
  return data as T;
}
const json = (v: unknown) => JSON.stringify(v);
const JSON_H = { 'Content-Type': 'application/json' };

export interface AdminState {
  draft: Content;
  published: Content;
  publishedAt: string | null;
  draftSavedAt: string | null;
}

export const api = {
  me: () => call<{ authenticated: boolean }>('GET', '/api/admin/me'),
  login: (username: string, password: string) => call<{ ok: true }>('POST', '/api/admin/login', json({ username, password }), JSON_H),
  logout: () => call<{ ok: true }>('POST', '/api/admin/logout'),
  state: () => call<AdminState>('GET', '/api/admin/state'),
  saveDraft: (c: Content) => call<{ draft: Content; draftSavedAt: string }>('PUT', '/api/admin/draft', json(c), JSON_H),
  publish: () => call<{ publishedAt: string }>('POST', '/api/admin/publish'),
  discard: () => call<{ draft: Content }>('POST', '/api/admin/discard'),
  upload: (file: Blob) => call<{ url: string; kind: 'image' | 'video'; bytes: number }>('POST', '/api/admin/upload', file, { 'Content-Type': 'application/octet-stream' }),
  password: (current: string, next: string) => call<{ ok: true }>('POST', '/api/admin/password', json({ current, next }), JSON_H),
};

/** Shrinks big photos in the browser before upload (max 1800 px, JPEG 86%). Videos pass through. */
export async function prepareFile(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 1800;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 600 * 1024) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.86));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}
