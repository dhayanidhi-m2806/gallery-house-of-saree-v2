import { LOOKS } from '../data/looks';
import { MOODS, PICKS } from '../data/moods';
import { PRODUCTS, FLETTING, BRIDAL } from '../data/products';
import { REELS } from '../data/reels';

/** Every image on the website, grouped by page and section. Slot keys match the names used by the site. */
export interface Slot { key: string; label: string; kind: 'image' | 'video'; aspect: 'portrait' | 'wide' | 'tall' }
export interface Section { id: string; title: string; note?: string; anchor?: string; slots: Slot[]; manage?: { to: string; label: string } }
export interface PageDef { id: string; title: string; path: string; blurb: string; sections: Section[] }

const img = (key: string, label: string, aspect: Slot['aspect'] = 'portrait'): Slot => ({ key, label, kind: 'image', aspect });
const productSlots = (list: { id: string; name: string }[]): Slot[] => list.map((p) => img(`${p.id}-front`, p.name));

export function pageDefs(): PageDef[] {
  return [
    {
      id: 'home', title: 'Home Page', path: '/', blurb: 'Hero, moods, looks, picks, rack, films, reels and bridal.',
      sections: [
        { id: 'hero', title: 'Hero banner', anchor: '', note: 'Wide landscape, subject on the right (text covers the left).', slots: [img('hero-1', 'Hero background', 'wide')] },
        { id: 'moods', title: 'Six Moods', anchor: 'moods', note: 'Arch windows, portrait 3:4.', slots: MOODS.map((m) => img(`mood-${m.id}`, m.name)) },
        { id: 'try', title: 'Try the Look', anchor: 'try', note: 'Model wearing the saree, portrait.', slots: LOOKS.map((l) => img(`look-${l.id}`, l.title)) },
        { id: 'silk', title: 'Pick a Silk', anchor: 'silk', note: 'Fanned cards, portrait 3:4.', slots: PICKS.map((p, i) => img(`pick-${i + 1}`, `${p.title[0]} ${p.title[1]}`)) },
        { id: 'rack', title: 'The Rack', anchor: 'rack', note: 'The rack shows each saree’s front photo — manage them under Products.', slots: [], manage: { to: '/admin/products', label: 'Manage product photos' } },
        { id: 'film', title: 'Muse Film', anchor: 'film', note: 'Gold-framed 16:9 video (MP4/WebM, up to 80 MB) and the side lifestyle photos.',
          slots: [{ key: 'muse-film', label: 'Film video', kind: 'video', aspect: 'wide' }, img('muse-film-poster', 'Film poster image', 'wide'),
            ...Array.from({ length: 16 }, (_, i) => img(`lifestyle-${i + 1}`, `Lifestyle ${i + 1}`))] },
        { id: 'reels', title: 'Muse Reels', anchor: 'reels', note: 'Vertical 9:16 videos (MP4/WebM) with an optional poster image.',
          slots: REELS.flatMap((r, i) => [{ key: `reel-${i + 1}`, label: `Reel ${i + 1} video · ${r.title}`, kind: 'video' as const, aspect: 'tall' as const }, img(`reel-${i + 1}-poster`, `Reel ${i + 1} poster`, 'tall')]) },
        { id: 'bridal', title: 'Bridal Collection', anchor: 'bridal', note: 'Shows the front photo of each bridal saree.', slots: productSlots(BRIDAL), manage: { to: '/admin/products', label: 'Edit all product views' } },
        { id: 'fletting', title: 'Saree Fletting', anchor: 'fletting', note: 'First four Saree Fletting products appear on the home page.', slots: productSlots(FLETTING.slice(0, 4)), manage: { to: '/admin/fletting', label: 'Manage Saree Fletting' } },
      ],
    },
    {
      id: 'collection', title: 'Saree Collection Page', path: '/shop', blurb: 'The shop grid — each saree’s photos.',
      sections: [{ id: 'grid', title: 'Product photos (front view)', note: 'Every product in the collection. Open a product under Products to set back, draped and detail views.', slots: productSlots(PRODUCTS), manage: { to: '/admin/products', label: 'Open Products' } }],
    },
    {
      id: 'fletting', title: 'Saree Fletting Page', path: '/fletting', blurb: 'The Saree Fletting showcase.',
      sections: [{ id: 'items', title: 'Saree Fletting photos', slots: productSlots(FLETTING), manage: { to: '/admin/fletting', label: 'Add or edit sarees' } }],
    },
  ];
}
