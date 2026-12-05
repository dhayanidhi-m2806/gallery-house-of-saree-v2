import { randomUUID } from 'node:crypto';

export const config = { path: '/api/*' };
const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'gallery-media';
const COOKIE = 'gallery_admin';
const SESSION_SECONDS = 60 * 60 * 8;
const MAX_IMAGE = 12 * 1024 * 1024;
const MAX_VIDEO = 80 * 1024 * 1024;
const emptyContent = () => ({ version: 1, images: {}, edits: {}, products: [], settings: { instagramUrl: '', whatsappNumber: '919994084089', whatsappMessage: "Hi, I'm interested in your saree collection." } });
const str = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '';
const num = (v, max = 10000000) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 && n <= max ? n : undefined; };
const SLOT = /^[a-z0-9][a-z0-9_-]{0,60}$/;
const ID = /^[a-z0-9][a-z0-9-]{1,40}$/;
const CATEGORIES = ['silk', 'half', 'blouse', 'checked', 'zari'];
const SECTIONS = ['shop', 'fletting'];
const HEX = /^#[0-9a-fA-F]{6}$/;

function allowedUpload(value) {
  if (typeof value !== 'string') return false;
  if (/^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp|avif|mp4|webm)$/.test(value)) return true;
  try {
    const u = new URL(value), base = new URL(process.env.SUPABASE_URL);
    return u.protocol === 'https:' && u.origin === base.origin && u.pathname.startsWith('/storage/v1/object/public/' + BUCKET + '/');
  } catch { return false; }
}
function cleanProduct(p) {
  if (!p || typeof p !== 'object' || typeof p.id !== 'string' || !ID.test(p.id)) return null;
  const name = str(p.name, 90), price = num(p.price);
  if (!name || price === undefined || price < 1) return null;
  const pal = p.palette && typeof p.palette === 'object' ? p.palette : {};
  const out = {
    id: p.id, section: SECTIONS.includes(p.section) ? p.section : 'shop',
    category: CATEGORIES.includes(p.category) ? p.category : 'silk', name, price,
    fabric: str(p.fabric, 60), colorText: str(p.colorText, 120),
    description: str(p.description, 600), details: str(p.details, 300),
    palette: { body: HEX.test(pal.body) ? pal.body : '#8b1a2f', border: HEX.test(pal.border) ? pal.border : '#14503f', zari: HEX.test(pal.zari) ? pal.zari : '#d9ad4e' },
    added: /^\d{4}-\d{2}-\d{2}/.test(p.added) ? String(p.added).slice(0, 10) : new Date().toISOString().slice(0, 10),
    visible: p.visible !== false, bridal: p.section !== 'fletting' && p.bridal === true,
  };
  const mrp = num(p.mrp); if (mrp && mrp > price) out.mrp = mrp;
  return out;
}
function sanitize(input) {
  const base = emptyContent();
  if (!input || typeof input !== 'object') return base;
  const images = {};
  for (const [k, v] of Object.entries(input.images && typeof input.images === 'object' ? input.images : {})) if (SLOT.test(k) && allowedUpload(v)) images[k] = v;
  const edits = {};
  for (const [k, v] of Object.entries(input.edits && typeof input.edits === 'object' ? input.edits : {})) {
    if (!ID.test(k) || !v || typeof v !== 'object') continue;
    const e = {}, name = str(v.name, 90), price = num(v.price), mrp = num(v.mrp), description = str(v.description, 600);
    if (name) e.name = name; if (price && price > 0) e.price = price; if (mrp && mrp > 0) e.mrp = mrp;
    if (description) e.description = description; if (v.hidden === true) e.hidden = true;
    if (Object.keys(e).length) edits[k] = e;
  }
  const seen = new Set(), products = [];
  for (const p of Array.isArray(input.products) ? input.products.slice(0, 300) : []) {
    const clean = cleanProduct(p);
    if (clean && !seen.has(clean.id)) { seen.add(clean.id); products.push(clean); }
  }
  const s = input.settings && typeof input.settings === 'object' ? input.settings : {};
  let instagramUrl = str(s.instagramUrl, 200);
  if (instagramUrl) {
    try { const u = new URL(instagramUrl), host = u.hostname.replace(/^www\./, ''); instagramUrl = u.protocol === 'https:' && (host === 'instagram.com' || host === 'instagr.am') ? u.toString() : ''; }
    catch { instagramUrl = ''; }
  }
  const digits = str(s.whatsappNumber, 20).replace(/\D/g, '');
  return { version: 1, images, edits, products, settings: {
    instagramUrl, whatsappNumber: digits.length >= 8 && digits.length <= 15 ? digits : base.settings.whatsappNumber,
    whatsappMessage: str(s.whatsappMessage, 200) || base.settings.whatsappMessage,
  } };
}
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
const fail = (message, status = 400) => json({ error: message }, status);
function cookie(token, maxAge = SESSION_SECONDS) { return COOKIE + '=' + encodeURIComponent(token) + '; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=' + maxAge; }
function getCookie(request) {
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === COOKIE) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return '';
}
function cfg() {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, ''), anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY, email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!url || !anon || !service || !email) throw new Error('Missing Netlify environment variables. Check the deployment setup guide.');
  return { url, anon, service, email };
}
async function sb(path, options = {}, service = false) {
  const c = cfg(), key = service ? c.service : c.anon;
  const headers = { apikey: key, Authorization: 'Bearer ' + (options.token || key), ...options.headers };
  if (options.body && typeof options.body === 'string') headers['Content-Type'] = 'application/json';
  const res = await fetch(c.url + path, { ...options, headers });
  const raw = await res.text(); let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!res.ok) { const e = new Error(data?.msg || data?.message || data?.error_description || data?.error || 'Supabase request failed (' + res.status + ')'); e.status = res.status; throw e; }
  return data;
}
async function adminFor(request) {
  const token = getCookie(request); if (!token) return null;
  try {
    const user = await sb('/auth/v1/user', { token });
    return user?.email?.toLowerCase() === cfg().email ? { user, token } : null;
  } catch { return null; }
}
async function readStore() {
  const rows = await sb('/rest/v1/gallery_content?id=eq.1&select=*', {}, true);
  if (rows?.[0]) return rows[0];
  const empty = emptyContent(), now = new Date().toISOString();
  const inserted = await sb('/rest/v1/gallery_content?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify({ id: 1, draft: empty, published: empty, draft_saved_at: now, published_at: null }) }, true);
  return inserted?.[0] || { draft: empty, published: empty, draft_saved_at: now, published_at: null };
}
async function saveStore(patch) {
  let rows = await sb('/rest/v1/gallery_content?id=eq.1', { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(patch) }, true);
  if (rows?.[0]) return rows[0];
  await readStore();
  rows = await sb('/rest/v1/gallery_content?id=eq.1', { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(patch) }, true);
  return rows?.[0] || null;
}
async function handle(request) {
  const url = new URL(request.url), route = request.method + ' ' + url.pathname;
  if (route === 'GET /api/health') return json({ ok: true });
  if (route === 'GET /api/content') {
    const row = await readStore(), admin = url.searchParams.get('preview') === '1' ? await adminFor(request) : null;
    return json(sanitize(admin ? row.draft : row.published));
  }
  if (route === 'POST /api/admin/login') {
    if (request.headers.get('x-requested-with') !== 'gallery-admin') return fail('Forbidden', 403);
    const body = await request.json().catch(() => ({}));
    if (typeof body.password !== 'string' || !body.password) return fail('Enter your password.');
    const c = cfg();
    const session = await sb('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: c.email, password: body.password }) });
    const user = await sb('/auth/v1/user', { token: session.access_token });
    if (user?.email?.toLowerCase() !== c.email) return fail('This account is not authorised for the admin panel.', 403);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(session.access_token) });
  }
  if (!url.pathname.startsWith('/api/admin/')) return fail('Not found', 404);
  const admin = await adminFor(request); if (!admin) return fail('Please sign in', 401);
  if (request.method !== 'GET' && request.headers.get('x-requested-with') !== 'gallery-admin') return fail('Forbidden', 403);
  if (route === 'GET /api/admin/me') return json({ authenticated: true });
  if (route === 'GET /api/admin/state') {
    const row = await readStore();
    return json({ draft: sanitize(row.draft), published: sanitize(row.published), publishedAt: row.published_at, draftSavedAt: row.draft_saved_at, dirty: JSON.stringify(row.draft) !== JSON.stringify(row.published) });
  }
  if (route === 'PUT /api/admin/draft') {
    const body = await request.json().catch(() => null);
    if (!body || JSON.stringify(body).length > 4 * 1024 * 1024) return fail('Draft is invalid or too large.', 413);
    const draft = sanitize(body), saved = await saveStore({ draft, draft_saved_at: new Date().toISOString() });
    return json({ ok: true, draft: sanitize(saved?.draft || draft), draftSavedAt: saved?.draft_saved_at || new Date().toISOString() });
  }
  if (route === 'POST /api/admin/publish') {
    const row = await readStore(), publishedAt = new Date().toISOString();
    await saveStore({ published: sanitize(row.draft), published_at: publishedAt });
    return json({ ok: true, publishedAt });
  }
  if (route === 'POST /api/admin/discard') {
    const row = await readStore(), draft = sanitize(row.published);
    await saveStore({ draft, draft_saved_at: new Date().toISOString() });
    return json({ ok: true, draft });
  }
  if (route === 'POST /api/admin/upload') {
    const body = await request.json().catch(() => ({})), kind = body.kind === 'video' ? 'video' : 'image';
    const allowed = kind === 'video' ? { mp4: 'video/mp4', webm: 'video/webm' } : { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif' };
    const ext = String(body.extension || '').toLowerCase().replace(/^\./, ''), contentType = allowed[ext], bytes = Number(body.bytes);
    const max = kind === 'video' ? MAX_VIDEO : MAX_IMAGE;
    if (!contentType || !Number.isFinite(bytes) || bytes < 1 || bytes > max) return fail(kind === 'video' ? 'Video must be MP4/WebM and no larger than 80 MB.' : 'Image must be JPG, PNG, WebP or AVIF and no larger than 12 MB.');
    const c = cfg(), path = 'uploads/' + randomUUID() + '.' + (ext === 'jpeg' ? 'jpg' : ext);
    const signed = await sb('/storage/v1/object/upload/sign/' + BUCKET + '/' + path, { method: 'POST', body: JSON.stringify({ upsert: false }) }, true);
    const signedPath = signed.signedURL || signed.signedUrl;
    if (!signedPath || !signed.token) return fail('Could not create a secure upload link.', 502);
    const uploadUrl = /^https?:\/\//.test(signedPath) ? signedPath : c.url + '/storage/v1' + (signedPath.startsWith('/') ? signedPath : '/' + signedPath);
    return json({ uploadUrl, token: signed.token, url: c.url + '/storage/v1/object/public/' + BUCKET + '/' + path, kind, bytes, contentType });
  }
  if (route === 'POST /api/admin/password') {
    const body = await request.json().catch(() => ({}));
    if (typeof body.current !== 'string' || typeof body.next !== 'string' || body.next.length < 10) return fail('New password must be at least 10 characters.');
    const c = cfg(), session = await sb('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: c.email, password: body.current }) });
    await sb('/auth/v1/user', { method: 'PUT', token: session.access_token, body: JSON.stringify({ password: body.next }) });
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(session.access_token) });
  }
  if (route === 'POST /api/admin/logout') return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) });
  return fail('Not found', 404);
}
export default async (request) => {
  try { return await handle(request); }
  catch (e) {
    console.error('Gallery API error:', e);
    const status = Number.isInteger(e.status) ? e.status : 500;
    return fail(status >= 500 ? 'Server configuration or database error. Check Netlify function logs.' : e.message, status);
  }
};
