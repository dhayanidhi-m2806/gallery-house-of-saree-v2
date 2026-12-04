import type { Category } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'silk', name: 'Silk Sarees' },
  { id: 'zari', name: 'Zari & Brocade' },
  { id: 'checked', name: 'Checked Silk' },
  { id: 'half', name: 'Half Sarees' },
  { id: 'blouse', name: 'Blouse Pieces' },
];

export const CATEGORY_BY_ID: Record<string, Category> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
