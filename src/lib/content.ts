/**
 * Website content managed from the admin panel.
 *
 * The site ships with built-in sample data (src/data). On start-up `loadContent()` fetches the
 * published content from the server and `applyContent()` layers it on top: replaced images,
 * edited prices/names, extra products and the Saree Fletting list. If the server cannot be reached
 * the site simply shows the built-in data.
 */
import { BASE_PRODUCTS, BRIDAL, FLETTING, PRODUCTS, PRODUCT_BY_ID } from '../data/products';
import { ITEM_BY_ID, refreshBundles } from '../data/looks';
import type { CategoryId, Product } from '../types';

export interface ProductEdit { name?: string; price?: number; mrp?: number; description?: string; hidden?: boolean }

export interface CustomProduct {
  id: string;
  section: 'shop' | 'fletting';
  category: CategoryId;
  name: string;
  price: number;
  mrp?: number;
  fabric: string;
  colorText: string;
  description: string;
  details: string;
  palette: { body: string; border: string; zari: string };
  added: string;
  visible: boolean;
  bridal?: boolean;
}

export interface Settings { instagramUrl: string; whatsappNumber: string; whatsappMessage: string }

export interface Content {
  version: 1;
  images: Record<string, string>;
  edits: Record<string, ProductEdit>;
  products: CustomProduct[];
  settings: Settings;
  preview?: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  instagramUrl: '',
  whatsappNumber: '919994084089',
  whatsappMessage: "Hi, I'm interested in your saree collection.",
};
export const emptyContent = (): Content => ({ version: 1, images: {}, edits: {}, products: [], settings: { ...DEFAULT_SETTINGS } });

let current: Content = emptyContent();
export const getContent = (): Content => current;
export const getSettings = (): Settings => current.settings;
/** URL of an image/video uploaded in the admin panel for a named slot. */
export const uploaded = (slot: string): string | undefined => current.images[slot.toLowerCase()];

const toProduct = (c: CustomProduct): Product => ({
  id: c.id,
  category: c.category,
  name: c.name,
  price: c.price,
  mrp: c.mrp,
  added: c.added,
  fabric: c.fabric || undefined,
  colorText: c.colorText || c.name,
  description: c.description || undefined,
  details: c.details || undefined,
  palette: { ...c.palette, pattern: 'buti', blouse: c.palette.border },
  moods: [],
  bridal: c.bridal || undefined,
  section: c.section,
});

export function applyContent(next: Content): void {
  current = { ...emptyContent(), ...next, settings: { ...DEFAULT_SETTINGS, ...next.settings } };

  // 1. built-in products: original values + admin edits
  const shop: Product[] = [];
  for (const base of BASE_PRODUCTS) {
    const live = PRODUCT_BY_ID[base.id];
    const e = current.edits[base.id] ?? {};
    Object.assign(live, base, {
      name: e.name ?? base.name,
      price: e.price ?? base.price,
      mrp: e.mrp ?? base.mrp,
      description: e.description ?? base.description,
    });
    if (!e.hidden) shop.push(live);
  }

  // 2. products added in the admin panel
  for (const id of Object.keys(PRODUCT_BY_ID)) if (!BASE_PRODUCTS.some((b) => b.id === id)) { delete PRODUCT_BY_ID[id]; delete ITEM_BY_ID[id]; }
  const fletting: Product[] = [];
  for (const c of current.products) {
    const p = toProduct(c);
    PRODUCT_BY_ID[p.id] = p;
    ITEM_BY_ID[p.id] = p;
    if (!c.visible) continue;
    (c.section === 'fletting' ? fletting : shop).push(p);
  }

  PRODUCTS.splice(0, PRODUCTS.length, ...shop);
  FLETTING.splice(0, FLETTING.length, ...fletting);
  BRIDAL.splice(0, BRIDAL.length, ...shop.filter((p) => p.bridal));
  refreshBundles();
}

/** Fetches published content (or the admin's draft in preview mode). Never throws. */
export async function loadContent(): Promise<void> {
  const preview = isPreview();
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 4000);
  try {
    const res = await fetch(`/api/content${preview ? '?preview=1' : ''}`, { signal: ctrl.signal, credentials: 'same-origin', headers: { Accept: 'application/json' } });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) return;
    const data = (await res.json()) as Content;
    if (data && data.version === 1) applyContent(data);
  } catch {
    /* server unreachable — built-in data is used */
  } finally {
    window.clearTimeout(timer);
  }
}

/** Preview mode (admin looks at the unpublished draft) is remembered for the browser tab. */
export function isPreview(): boolean {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get('preview') === '1') sessionStorage.setItem('gallery.preview', '1');
    if (q.get('preview') === '0') sessionStorage.removeItem('gallery.preview');
    return sessionStorage.getItem('gallery.preview') === '1';
  } catch {
    return false;
  }
}
