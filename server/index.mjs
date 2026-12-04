/**
 * GALLERY (HOUSE OF SAREE) — content server. Zero dependencies (Node 20+).
 *
 *  - serves the built site (dist/) and uploaded files (data/uploads/)
 *  - GET  /api/content            published content (admin cookie + ?preview=1 → draft)
 *  - /api/admin/*                 login, draft, upload, publish (cookie session, CSRF header)
 *
 * Data lives in ./data (content.json, admin.json, secret.key, uploads/). Back this folder up.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { sanitizeContent, emptyContent } from './content.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const UPLOADS = path.join(DATA, 'uploads');
const DIST = path.resolve(process.env.DIST_DIR || path.join(ROOT, 'dist'));
const PORT = Number(process.env.PORT || 8787);
const SESSION_MS = 12 * 60 * 60 * 1000;
const MAX_IMAGE = 12 * 1024 * 1024;
const MAX_VIDEO = 80 * 1024 * 1024;

fs.mkdirSync(UPLOADS, { recursive: true });

/* ---------- small persistence helpers ---------- */
const readJson = (file, fallback) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
};
const writeJson = (file, value) => {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file);
};

const CONTENT_FILE = path.join(DATA, 'content.json');
const ADMIN_FILE = path.join(DATA, 'admin.json');
const SECRET_FILE = path.join(DATA, 'secret.key');

let store = readJson(CONTENT_FILE, null) || { published: emptyContent(), draft: emptyContent(), publishedAt: null, draftSavedAt: null };
store.published = sanitizeContent(store.published);
store.draft = sanitizeContent(store.draft);

let secret;
try { secret = fs.readFileSync(SECRET_FILE); } catch {
  secret = crypto.randomBytes(48);
  fs.writeFileSync(SECRET_FILE, secret, { mode: 0o600 });
}

/* ---------- admin password (scrypt) ---------- */
const hashPw = (pw, salt = crypto.randomBytes(16).toString('hex')) =>
  ({ salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') });
const checkPw = (pw, rec) => {
  const a = Buffer.from(hashPw(pw, rec.salt).hash, 'hex');
  const b = Buffer.from(rec.hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

let admin = readJson(ADMIN_FILE, null);
if (!admin) {
  const fromEnv = process.env.ADMIN_PASSWORD;
  const pw = fromEnv || crypto.randomBytes(9).toString('base64url');
  admin = { username: 'admin', ...hashPw(pw) };
  writeJson(ADMIN_FILE, admin);
  if (!fromEnv) {
    console.log('\n  First run — admin login created.\n  Username: admin\n  Password: ' + pw + '\n  (shown once; change it in Admin → Settings)\n');
  }
} else if (process.env.ADMIN_PASSWORD && !checkPw(process.env.ADMIN_PASSWORD, admin)) {
  // Setting ADMIN_PASSWORD explicitly resets the password on next start.
  admin = { username: 'admin', ...hashPw(process.env.ADMIN_PASSWORD) };
  writeJson(ADMIN_FILE, admin);
  console.log('  Admin password updated from ADMIN_PASSWORD.');
}

/* ---------- sessions: signed cookie ---------- */
const sign = (data) => crypto.createHmac('sha256', secret).update(data).digest('base64url');
const makeToken = () => {
  const body = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_MS, v: admin.salt.slice(0, 8) })).toString('base64url');
  return `${body}.${sign(body)}`;
};
const parseCookies = (req) =>
  Object.fromEntries((req.headers.cookie || '').split(';').map((c) => c.trim().split(/=(.*)/s).slice(0, 2)).filter((p) => p[0]));
const isAdmin = (req) => {
  const token = parseCookies(req).gallery_admin;
  if (!token) return false;
  const [body, sig] = token.split('.');
  if (!body || !sig) return false;
  const good = sign(body);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return false;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    return p.exp > Date.now() && p.v === admin.salt.slice(0, 8); // password change invalidates old sessions
  } catch { return false; }
};
const cookie = (req, value, maxAge) => {
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  return `gallery_admin=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`;
};

/* ---------- login throttling ---------- */
const fails = new Map();
const ipOf = (req) => (req.socket.remoteAddress || '?');
const throttled = (ip) => {
  const f = fails.get(ip);
  return !!f && f.n >= 6 && Date.now() - f.t < 5 * 60 * 1000;
};
const noteFail = (ip) => {
  const f = fails.get(ip);
  fails.set(ip, f && Date.now() - f.t < 5 * 60 * 1000 ? { n: f.n + 1, t: Date.now() } : { n: 1, t: Date.now() });
};

/* ---------- http helpers ---------- */
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};
const send = (res, status, body, headers = {}) => {
  const isObj = body !== null && typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(status, { ...SECURITY, 'Content-Type': isObj ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8', ...headers });
  res.end(isObj ? JSON.stringify(body) : body);
};
const readBody = (req, limit) => new Promise((resolve, reject) => {
  const chunks = [];
  let n = 0;
  req.on('data', (c) => {
    n += c.length;
    if (n > limit) { reject(Object.assign(new Error('Too large'), { status: 413 })); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', () => resolve(Buffer.concat(chunks)));
  req.on('error', reject);
});
const readJsonBody = async (req, limit = 2 * 1024 * 1024) => {
  const raw = await readBody(req, limit);
  try { return raw.length ? JSON.parse(raw.toString('utf8')) : {}; } catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
};

/* ---------- file type sniffing (never trust the client's MIME) ---------- */
function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', kind: 'image' };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', kind: 'image' };
  if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return { ext: 'webp', kind: 'image' };
  if (buf.subarray(4, 8).toString() === 'ftyp') {
    const brand = buf.subarray(8, 12).toString();
    if (brand === 'avif' || brand === 'avis') return { ext: 'avif', kind: 'image' };
    return { ext: 'mp4', kind: 'video' };
  }
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return { ext: 'webm', kind: 'video' };
  return null;
}
const MIME = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json',
  svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif',
  gif: 'image/gif', ico: 'image/x-icon', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8',
};

/* ---------- uploads (streamed to disk, sniffed after) ---------- */
function handleUpload(req, res) {
  const declared = Number(req.headers['content-length'] || 0);
  if (declared > MAX_VIDEO) return send(res, 413, { error: 'File too large' });
  const id = crypto.randomBytes(12).toString('hex');
  const tmp = path.join(UPLOADS, `${id}.part`);
  const out = fs.createWriteStream(tmp);
  let n = 0;
  let aborted = false;
  const fail = (status, error) => {
    if (aborted) return;
    aborted = true;
    out.destroy();
    fs.rm(tmp, { force: true }, () => {});
    send(res, status, { error });
  };
  req.on('data', (c) => {
    n += c.length;
    if (n > MAX_VIDEO) { fail(413, 'File too large'); req.destroy(); }
  });
  req.on('error', () => fail(400, 'Upload interrupted'));
  req.pipe(out);
  out.on('error', () => fail(500, 'Could not save file'));
  out.on('finish', () => {
    if (aborted) return;
    const fd = fs.openSync(tmp, 'r');
    const head = Buffer.alloc(16);
    fs.readSync(fd, head, 0, 16, 0);
    fs.closeSync(fd);
    const type = sniff(head);
    if (!type) return fail(415, 'Unsupported file. Use JPG, PNG, WebP, AVIF, MP4 or WebM.');
    if (type.kind === 'image' && n > MAX_IMAGE) return fail(413, 'Image is larger than 12 MB');
    const name = `${id}.${type.ext}`;
    fs.renameSync(tmp, path.join(UPLOADS, name));
    send(res, 201, { url: `/uploads/${name}`, kind: type.kind, bytes: n });
  });
}

/* ---------- API ---------- */
async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  if (route === 'GET /api/health') return send(res, 200, { ok: true });

  if (route === 'GET /api/content') {
    const preview = url.searchParams.get('preview') === '1' && isAdmin(req);
    return send(res, 200, preview ? { ...store.draft, preview: true } : store.published, { 'Cache-Control': 'no-cache' });
  }

  if (route === 'GET /api/admin/me') return send(res, 200, { authenticated: isAdmin(req) }, { 'Cache-Control': 'no-store' });

  if (route === 'POST /api/admin/login') {
    if (req.headers['x-requested-with'] !== 'gallery-admin') return send(res, 403, { error: 'Forbidden' });
    const ip = ipOf(req);
    if (throttled(ip)) return send(res, 429, { error: 'Too many attempts. Try again in a few minutes.' });
    const { username, password } = await readJsonBody(req, 4096);
    const ok = typeof password === 'string' && username === admin.username && checkPw(password, admin);
    if (!ok) { noteFail(ip); return send(res, 401, { error: 'Incorrect username or password' }); }
    fails.delete(ip);
    return send(res, 200, { ok: true }, { 'Set-Cookie': cookie(req, makeToken(), SESSION_MS / 1000) });
  }

  if (!url.pathname.startsWith('/api/admin/')) return send(res, 404, { error: 'Not found' });

  // everything below needs a session and (for writes) the CSRF header
  if (!isAdmin(req)) return send(res, 401, { error: 'Please sign in' });
  if (req.method !== 'GET' && req.headers['x-requested-with'] !== 'gallery-admin') return send(res, 403, { error: 'Forbidden' });

  switch (route) {
    case 'POST /api/admin/logout':
      return send(res, 200, { ok: true }, { 'Set-Cookie': cookie(req, '', 0) });

    case 'GET /api/admin/state':
      return send(res, 200, {
        draft: store.draft, published: store.published, publishedAt: store.publishedAt, draftSavedAt: store.draftSavedAt,
        dirty: JSON.stringify(store.draft) !== JSON.stringify(store.published),
      }, { 'Cache-Control': 'no-store' });

    case 'PUT /api/admin/draft': {
      const body = await readJsonBody(req, 4 * 1024 * 1024);
      store.draft = sanitizeContent(body);
      store.draftSavedAt = new Date().toISOString();
      writeJson(CONTENT_FILE, store);
      return send(res, 200, { ok: true, draft: store.draft, draftSavedAt: store.draftSavedAt });
    }

    case 'POST /api/admin/publish':
      store.published = sanitizeContent(store.draft);
      store.publishedAt = new Date().toISOString();
      writeJson(CONTENT_FILE, store);
      return send(res, 200, { ok: true, publishedAt: store.publishedAt });

    case 'POST /api/admin/discard':
      store.draft = sanitizeContent(store.published);
      store.draftSavedAt = new Date().toISOString();
      writeJson(CONTENT_FILE, store);
      return send(res, 200, { ok: true, draft: store.draft });

    case 'POST /api/admin/upload':
      return handleUpload(req, res);

    case 'POST /api/admin/password': {
      const { current, next } = await readJsonBody(req, 4096);
      if (typeof current !== 'string' || !checkPw(current, admin)) return send(res, 400, { error: 'Current password is incorrect' });
      if (typeof next !== 'string' || next.length < 10) return send(res, 400, { error: 'New password must be at least 10 characters' });
      admin = { username: 'admin', ...hashPw(next) };
      writeJson(ADMIN_FILE, admin);
      return send(res, 200, { ok: true }, { 'Set-Cookie': cookie(req, makeToken(), SESSION_MS / 1000) });
    }

    default:
      return send(res, 404, { error: 'Not found' });
  }
}

/* ---------- static files ---------- */
function serveFile(req, res, file, cache) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Not found');
    const ext = path.extname(file).slice(1).toLowerCase();
    const headers = { ...SECURITY, 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': cache, 'Accept-Ranges': 'bytes' };
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      let start = range[1] ? Number(range[1]) : Math.max(0, st.size - Number(range[2]));
      let end = range[1] && range[2] ? Number(range[2]) : st.size - 1;
      end = Math.min(end, st.size - 1);
      if (start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      return req.method === 'HEAD' ? res.end() : fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}
const inside = (base, target) => target === base || target.startsWith(base + path.sep);

function serveStatic(req, res, url) {
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return send(res, 400, 'Bad request'); }
  if (pathname.includes('\0')) return send(res, 400, 'Bad request');

  if (pathname.startsWith('/uploads/')) {
    const file = path.resolve(UPLOADS, '.' + pathname.slice('/uploads'.length));
    if (!inside(UPLOADS, file) || file.endsWith('.part')) return send(res, 404, 'Not found');
    return serveFile(req, res, file, 'public, max-age=31536000, immutable');
  }
  if (!fs.existsSync(DIST)) return send(res, 503, 'Site not built yet. Run "npm run build" first.');
  const file = path.resolve(DIST, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (inside(DIST, file) && fs.existsSync(file) && fs.statSync(file).isFile()) {
    return serveFile(req, res, file, pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache');
  }
  if (path.extname(pathname)) return send(res, 404, 'Not found');
  serveFile(req, res, path.join(DIST, 'index.html'), 'no-cache'); // SPA fallback
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
    serveStatic(req, res, url);
  } catch (e) {
    const status = e.status || 500;
    if (status === 500) console.error(e);
    if (!res.headersSent) send(res, status, { error: status === 500 ? 'Server error' : e.message });
  }
});

server.listen(PORT, () => console.log(`GALLERY server running at http://localhost:${PORT}  (admin: /admin)`));
export { server };
