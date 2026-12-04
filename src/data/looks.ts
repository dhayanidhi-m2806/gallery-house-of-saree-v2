import type { Accessory, Bundle, Item, Look } from '../types';
import { PRODUCT_BY_ID } from './products';
import { BUNDLE_DISCOUNT } from './store';

export const ACCESSORIES: Accessory[] = [
  { id: 'a-blouse-gold', kind: 'blouse', name: 'Gold Zari Blouse', price: 2400, color: '#c9a043', accent: '#7a1626' },
  { id: 'a-blouse-green', kind: 'blouse', name: 'Emerald Silk Blouse', price: 2200, color: '#14503f', accent: '#d9ad4e' },
  { id: 'a-blouse-ruby', kind: 'blouse', name: 'Ruby Silk Blouse', price: 2200, color: '#8b1a2f', accent: '#d9ad4e' },
  { id: 'a-choker', kind: 'choker', name: 'Temple Choker', price: 3800, color: '#c9a043', accent: '#a3162b' },
  { id: 'a-jhumka', kind: 'jhumka', name: 'Gold Jhumkas', price: 1600, color: '#d9ad4e', accent: '#7a1626' },
  { id: 'a-ottiyanam', kind: 'ottiyanam', name: 'Ottiyanam Waist Belt', price: 4200, color: '#c9a043', accent: '#14503f' },
  { id: 'a-bangles', kind: 'bangles', name: 'Kundan Bangles (pair)', price: 1900, color: '#d9ad4e', accent: '#a3162b' },
];

const look = (id: string, title: string, note: string, sareeId: string, acc: string[]): Look =>
  ({ id, title, note, sareeId, itemIds: [sareeId, ...acc], bundleId: `bundle-${id}` });

export const LOOKS: Look[] = [
  look('l1', 'Ruby Gopuram', 'Temple border, temple jewellery.', 's1', ['a-blouse-green', 'a-choker', 'a-jhumka']),
  look('l2', 'Emerald Mayil', 'Peacock-green silk with gold.', 's2', ['a-blouse-ruby', 'a-jhumka', 'a-bangles']),
  look('l3', 'Peacock Dusk', 'Evening blues and magenta.', 's3', ['a-blouse-gold', 'a-jhumka']),
  look('l4', 'Kanchi Rani', 'Rani checks, festive gold.', 'k2', ['a-blouse-green', 'a-choker', 'a-bangles']),
  look('l5', 'Bengal Garden', 'Floral brocade, light jewellery.', 'z1', ['a-blouse-gold', 'a-jhumka']),
  look('l6', 'Banarasi Gold', 'Wine and gold for the reception.', 'z2', ['a-blouse-gold', 'a-choker', 'a-ottiyanam']),
  look('l7', 'Ivory Elephant', 'Ivory silk with maroon accents.', 's4', ['a-blouse-ruby', 'a-choker', 'a-jhumka']),
  look('l8', 'Crimson Muhurtham', 'The full bridal set.', 'b1', ['a-blouse-gold', 'a-choker', 'a-jhumka', 'a-ottiyanam', 'a-bangles']),
];

export const BUNDLES: Bundle[] = [];

/** Every buyable item by id: products, accessories and look bundles. */
export const ITEM_BY_ID: Record<string, Item> = {};

/** Rebuilds bundle prices (and the item index) from the current product prices. */
export function refreshBundles(): void {
  Object.assign(ITEM_BY_ID, PRODUCT_BY_ID);
  for (const a of ACCESSORIES) ITEM_BY_ID[a.id] = a;
  const next: Bundle[] = LOOKS.map((l) => {
    const listPrice = l.itemIds.reduce((sum, id) => sum + (ITEM_BY_ID[id]?.price ?? 0), 0);
    return {
      id: l.bundleId,
      kind: 'bundle',
      name: `${l.title} — full look`,
      price: Math.round(listPrice * (1 - BUNDLE_DISCOUNT)),
      listPrice,
      sareeId: l.sareeId,
      lookId: l.id,
      count: l.itemIds.length,
    };
  });
  BUNDLES.splice(0, BUNDLES.length, ...next);
  for (const b of next) ITEM_BY_ID[b.id] = b;
}

refreshBundles();
