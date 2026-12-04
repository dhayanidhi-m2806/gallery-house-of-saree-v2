/** Content schema + sanitiser. Everything saved by the admin passes through here. */
const CATEGORIES = ['silk', 'half', 'blouse', 'checked', 'zari'];
const SECTIONS = ['shop', 'fletting'];
const SLOT = /^[a-z0-9][a-z0-9_-]{0,60}$/;
const UPLOAD_URL = /^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp|avif|mp4|webm)$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const ID = /^[a-z0-9][a-z0-9-]{1,40}$/;

export const emptyContent = () => ({
  version: 1,
  images: {},
  edits: {},
  products: [],
  settings: { instagramUrl: '', whatsappNumber: '919994084089', whatsappMessage: "Hi, I'm interested in your saree collection." },
});

const str = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '');
const num = (v, max = 10_000_000) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 && n <= max ? n : undefined;
};
const bool = (v) => v === true;

function sanitizeProduct(p) {
  if (!p || typeof p !== 'object' || typeof p.id !== 'string' || !ID.test(p.id)) return null;
  const name = str(p.name, 90);
  const price = num(p.price);
  if (!name || price === undefined || price < 1) return null;
  const pal = p.palette && typeof p.palette === 'object' ? p.palette : {};
  const out = {
    id: p.id,
    section: SECTIONS.includes(p.section) ? p.section : 'shop',
    category: CATEGORIES.includes(p.category) ? p.category : 'silk',
    name,
    price,
    fabric: str(p.fabric, 60),
    colorText: str(p.colorText, 120),
    description: str(p.description, 600),
    details: str(p.details, 300),
    palette: {
      body: HEX.test(pal.body) ? pal.body : '#8b1a2f',
      border: HEX.test(pal.border) ? pal.border : '#14503f',
      zari: HEX.test(pal.zari) ? pal.zari : '#d9ad4e',
    },
    added: /^\d{4}-\d{2}-\d{2}/.test(p.added) ? String(p.added).slice(0, 10) : new Date().toISOString().slice(0, 10),
    visible: p.visible !== false,
    bridal: p.section !== 'fletting' && p.bridal === true,
  };
  const mrp = num(p.mrp);
  if (mrp && mrp > price) out.mrp = mrp;
  return out;
}

export function sanitizeContent(input) {
  const base = emptyContent();
  if (!input || typeof input !== 'object') return base;

  const images = {};
  for (const [k, v] of Object.entries(input.images && typeof input.images === 'object' ? input.images : {})) {
    if (SLOT.test(k) && typeof v === 'string' && UPLOAD_URL.test(v)) images[k] = v;
  }

  const edits = {};
  for (const [k, v] of Object.entries(input.edits && typeof input.edits === 'object' ? input.edits : {})) {
    if (!ID.test(k) || !v || typeof v !== 'object') continue;
    const e = {};
    const name = str(v.name, 90); if (name) e.name = name;
    const price = num(v.price); if (price && price > 0) e.price = price;
    const mrp = num(v.mrp); if (mrp && mrp > 0) e.mrp = mrp;
    const description = str(v.description, 600); if (description) e.description = description;
    if (bool(v.hidden)) e.hidden = true;
    if (Object.keys(e).length) edits[k] = e;
  }

  const seen = new Set();
  const products = [];
  for (const p of Array.isArray(input.products) ? input.products.slice(0, 300) : []) {
    const clean = sanitizeProduct(p);
    if (clean && !seen.has(clean.id)) { seen.add(clean.id); products.push(clean); }
  }

  const s = input.settings && typeof input.settings === 'object' ? input.settings : {};
  let instagramUrl = str(s.instagramUrl, 200);
  if (instagramUrl) {
    try {
      const u = new URL(instagramUrl);
      const host = u.hostname.replace(/^www\./, '');
      instagramUrl = u.protocol === 'https:' && (host === 'instagram.com' || host === 'instagr.am') ? u.toString() : '';
    } catch { instagramUrl = ''; }
  }
  const digits = str(s.whatsappNumber, 20).replace(/\D/g, '');
  return {
    version: 1,
    images,
    edits,
    products,
    settings: {
      instagramUrl,
      whatsappNumber: digits.length >= 8 && digits.length <= 15 ? digits : base.settings.whatsappNumber,
      whatsappMessage: str(s.whatsappMessage, 200) || base.settings.whatsappMessage,
    },
  };
}
