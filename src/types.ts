export type CategoryId = 'silk' | 'half' | 'blouse' | 'checked' | 'zari';
export type MoodId = 'wedding' | 'kanchi' | 'banarasi' | 'temple' | 'festive' | 'checks';
export type Pattern = 'buti' | 'paisley' | 'floral' | 'stripes' | 'checks' | 'sequin' | 'plain';
/** `hung` is the garment alone (no rod/backdrop) for the clothes rail. */
export type View = 'front' | 'back' | 'drape' | 'detail' | 'hung';
export type SortKey = 'featured' | 'newest' | 'low' | 'high' | 'az';

export interface Palette {
  body: string;
  body2?: string;
  border: string;
  zari: string;
  pallu?: string;
  pattern: Pattern;
  wide?: boolean;
  blouse: string;
}

export interface Category {
  id: CategoryId;
  name: string;
}

export interface Mood {
  id: MoodId;
  name: string;
  note: string;
  /** Product whose artwork represents the mood until a photo is added. */
  productId: string;
  tone: string;
}

export interface Product {
  id: string;
  category: CategoryId;
  name: string;
  /** Selling price in INR. */
  price: number;
  /** Optional original price; when higher than `price` a discount tag is shown. */
  mrp?: number;
  /** ISO date; drives the "New" tag and "Newest" sort. */
  added: string;
  fabric?: string;
  colorText: string;
  palette: Palette;
  moods: MoodId[];
  bridal?: boolean;
  /** Optional details — shown only when provided. */
  palluNote?: string;
  description?: string;
  blouseInfo?: string;
  care?: string;
  delivery?: string;
  /** Set on admin-added products: 'fletting' items live in the Saree Fletting section, not the shop grid. */
  section?: 'shop' | 'fletting';
  /** Short extra line (e.g. fabric note) shown on Saree Fletting cards. */
  details?: string;
}

export type AccessoryKind = 'blouse' | 'choker' | 'jhumka' | 'ottiyanam' | 'bangles';

export interface Accessory {
  id: string;
  kind: AccessoryKind;
  name: string;
  price: number;
  color: string;
  accent: string;
}

/** A full look sold together at the bundle discount. */
export interface Bundle {
  id: string;
  kind: 'bundle';
  name: string;
  price: number;
  listPrice: number;
  sareeId: string;
  lookId: string;
  count: number;
}

export type Item = Product | Accessory | Bundle;

export const isProduct = (i: Item): i is Product => 'palette' in i;
export const isBundle = (i: Item): i is Bundle => 'kind' in i && i.kind === 'bundle';
export const isAccessory = (i: Item): i is Accessory => 'kind' in i && i.kind !== 'bundle';

export interface Look {
  id: string;
  title: string;
  note: string;
  sareeId: string;
  /** Saree id first, then accessory ids. */
  itemIds: string[];
  bundleId: string;
}

export interface Pick {
  id: string;
  productId: string;
  title: [string, string];
  bg: string;
}

export interface Reel {
  title: string;
  productId: string;
  view: View;
  motion: 'sway' | 'pan' | 'tilt' | 'zoom' | 'shimmer';
  duration: string;
  fabric: string;
  location: string;
}
