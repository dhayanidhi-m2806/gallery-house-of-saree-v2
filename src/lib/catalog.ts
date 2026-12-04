import { CATEGORY_BY_ID } from '../data/categories';
import { PRODUCTS } from '../data/products';
import type { MoodId, Product, SortKey } from '../types';

export function filterProducts(category: string, sort: SortKey, q: string, mood = ''): Product[] {
  const query = q.trim().toLowerCase();
  const list = PRODUCTS.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (mood && !p.moods.includes(mood as MoodId)) return false;
    if (!query) return true;
    return `${p.name} ${CATEGORY_BY_ID[p.category].name} ${p.fabric ?? ''} ${p.colorText}`.toLowerCase().includes(query);
  });
  const by: Record<SortKey, ((a: Product, b: Product) => number) | null> = {
    featured: null,
    newest: (a, b) => new Date(b.added).getTime() - new Date(a.added).getTime(),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    az: (a, b) => a.name.localeCompare(b.name),
  };
  const cmp = by[sort];
  return cmp ? [...list].sort(cmp) : list;
}

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'low', label: 'Price: Low to High' },
  { value: 'high', label: 'Price: High to Low' },
  { value: 'az', label: 'Name: A to Z' },
];

export const isSortKey = (v: string | null): v is SortKey => !!v && SORT_OPTIONS.some((o) => o.value === v);
