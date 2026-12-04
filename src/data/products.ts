import type { MoodId, Palette, Pattern, Product } from '../types';

const pal = (body: string, border: string, zari: string, pattern: Pattern, extra: Partial<Palette> = {}): Palette =>
  ({ body, border, zari, pattern, blouse: border, ...extra });

const p = (
  id: string, category: Product['category'], name: string, price: number, colorText: string,
  palette: Palette, moods: MoodId[], extra: Partial<Product> = {},
): Product => ({ id, category, name, price, colorText, palette, moods, added: '2026-01-01', ...extra });

/** Built-in sample catalogue (not the shop's real stock). Never mutated — admin edits are layered on copies. */
export const BASE_PRODUCTS: readonly Product[] = Object.freeze([
  p('s1', 'silk', 'Ruby Temple-Border Silk', 18500, 'Ruby red with emerald temple border', pal('#8b1a2f', '#14503f', '#d9ad4e', 'buti', { wide: true }), ['kanchi', 'temple', 'wedding'], { fabric: 'Pure Kanchipuram silk', mrp: 21500, added: '2026-03-10' }),
  p('s2', 'silk', 'Emerald Zari Silk', 16800, 'Emerald green with gold zari', pal('#14503f', '#8b1a2f', '#d9ad4e', 'paisley'), ['kanchi', 'festive'], { fabric: 'Pure Kanchipuram silk', added: '2026-02-18' }),
  p('s3', 'silk', 'Peacock Blue Silk', 15400, 'Peacock blue with magenta border', pal('#155e75', '#9d174d', '#e0b85a', 'buti'), ['kanchi', 'festive'], { fabric: 'Pure Kanchipuram silk', added: '2026-02-02' }),
  p('s4', 'silk', 'Ivory Elephant Silk', 19900, 'Ivory with maroon elephant border', pal('#f1e6cf', '#7a1626', '#c9a043', 'floral', { wide: true }), ['temple', 'wedding'], { fabric: 'Pure Kanchipuram silk', mrp: 22900, added: '2026-01-20' }),
  p('k1', 'checked', 'Palace Check Silk', 12600, 'Mustard and maroon palace checks', pal('#c08a1e', '#7a1626', '#e8c46a', 'checks'), ['checks'], { fabric: 'Silk', added: '2026-03-01' }),
  p('k2', 'checked', 'Kanchi Rani Check Silk', 13900, 'Rani pink checks with green border', pal('#b0306a', '#1f5a3d', '#d9ad4e', 'checks'), ['checks', 'kanchi'], { fabric: 'Kanchipuram silk', added: '2026-01-28' }),
  p('h1', 'half', 'Rose Half Saree', 8900, 'Rose pink with gold border', pal('#e58aa3', '#8b1a2f', '#d9ad4e', 'floral'), ['festive'], { fabric: 'Silk blend', added: '2026-02-24' }),
  p('h2', 'half', 'Mint Half Saree', 8400, 'Mint green with peach border', pal('#9fd3b8', '#e2906e', '#d9ad4e', 'buti'), ['festive'], { fabric: 'Silk blend', added: '2026-01-12' }),
  p('z1', 'zari', 'Bengal Garden Brocade', 14200, 'Deep green with floral brocade', pal('#1d4d3a', '#c08a1e', '#e8c46a', 'floral'), ['banarasi', 'festive'], { fabric: 'Brocade silk', added: '2026-02-10' }),
  p('z2', 'zari', 'Banarasi Gold Brocade', 17600, 'Gold brocade on wine', pal('#6b1530', '#c9a043', '#f0cf73', 'paisley', { wide: true }), ['banarasi', 'wedding'], { fabric: 'Banarasi silk', mrp: 19800, added: '2026-03-05' }),
  p('z3', 'zari', 'Festive Maroon Zari', 11800, 'Maroon with sequin zari', pal('#7a1626', '#d9ad4e', '#f0cf73', 'sequin'), ['festive'], { fabric: 'Art silk', added: '2026-01-05' }),
  p('z4', 'zari', 'Saffron Festive Brocade', 12900, 'Saffron with red brocade border', pal('#e08a1e', '#a3162b', '#f0cf73', 'stripes'), ['festive', 'banarasi'], { fabric: 'Brocade silk', added: '2026-02-14' }),
  p('b1', 'silk', 'Crimson Bridal Zari', 32500, 'Crimson with heavy gold zari', pal('#a3162b', '#d9ad4e', '#f0cf73', 'buti', { wide: true }), ['wedding', 'kanchi'], { fabric: 'Pure Kanchipuram silk', bridal: true, mrp: 36000, added: '2026-03-12' }),
  p('b2', 'silk', 'Ivory & Gold Bridal', 29800, 'Ivory body with gold zari border', pal('#f3e9d2', '#c9a043', '#e8c46a', 'paisley', { wide: true }), ['wedding'], { fabric: 'Pure Kanchipuram silk', bridal: true, added: '2026-02-26' }),
  p('b3', 'zari', 'Blush Bridal Brocade', 27400, 'Blush pink with gold brocade', pal('#e7a5ad', '#8b1a2f', '#e8c46a', 'floral'), ['wedding', 'banarasi'], { fabric: 'Banarasi silk', bridal: true, mrp: 30500, added: '2026-02-06' }),
  p('b4', 'silk', 'Emerald Bridal Silk', 30600, 'Emerald with ruby and gold border', pal('#0f4a37', '#a3162b', '#e0b85a', 'buti', { wide: true }), ['wedding', 'temple'], { fabric: 'Pure Kanchipuram silk', bridal: true, added: '2026-01-24' }),
  p('b5', 'silk', 'Royal Purple Bridal', 28900, 'Royal purple with gold temple border', pal('#4c1d5e', '#c9a043', '#f0cf73', 'paisley'), ['wedding', 'temple'], { fabric: 'Pure Kanchipuram silk', bridal: true, added: '2026-01-15' }),
  p('bl1', 'blouse', 'Gold Zari Blouse Piece', 2400, 'Gold zari', pal('#c9a043', '#7a1626', '#f0cf73', 'sequin'), [], { fabric: 'Silk', added: '2026-02-20' }),
  p('bl2', 'blouse', 'Emerald Silk Blouse', 2200, 'Emerald green', pal('#14503f', '#c9a043', '#e8c46a', 'plain'), [], { fabric: 'Silk', added: '2026-01-30' }),
  p('bl3', 'blouse', 'Ruby Brocade Blouse', 2600, 'Ruby red brocade', pal('#8b1a2f', '#d9ad4e', '#f0cf73', 'floral'), [], { fabric: 'Brocade', added: '2026-01-08' }),
].map((x) => Object.freeze(x))) as readonly Product[];

/** Live product objects by id (built-in + admin-added). */
export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(
  BASE_PRODUCTS.map((b) => [b.id, { ...b, palette: { ...b.palette }, moods: [...b.moods] }]),
);

/** Products shown in the shop grid. */
export const PRODUCTS: Product[] = BASE_PRODUCTS.map((b) => PRODUCT_BY_ID[b.id]);
/** Saree Fletting products (added in the admin panel). */
export const FLETTING: Product[] = [];
/** Bridal collection. */
export const BRIDAL: Product[] = PRODUCTS.filter((x) => x.bridal);

/** Percentage off the MRP, or 0 when there is no discount. */
export const discountPct = (x: Product): number =>
  x.mrp && x.mrp > x.price ? Math.round(((x.mrp - x.price) / x.mrp) * 100) : 0;
