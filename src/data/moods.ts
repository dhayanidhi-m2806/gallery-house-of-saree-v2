import type { Mood, Pick } from '../types';

export const MOODS: Mood[] = [
  { id: 'wedding', name: 'Wedding Edit', note: 'Heavy zari for the muhurtham.', productId: 'b1', tone: '#f8ecee' },
  { id: 'kanchi', name: 'Kanchipuram Icons', note: 'Pure silk, woven to last generations.', productId: 's2', tone: '#eef3ee' },
  { id: 'banarasi', name: 'Banarasi Heirlooms', note: 'Brocade gardens in gold.', productId: 'z2', tone: '#f4ecf0' },
  { id: 'temple', name: 'Temple Borders', note: 'Gopuram borders, classic contrasts.', productId: 's1', tone: '#fbf0dc' },
  { id: 'festive', name: 'Festive Brocade', note: 'Bright colours for every celebration.', productId: 'z4', tone: '#f6efe0' },
  { id: 'checks', name: 'Checked Classics', note: 'Palace checks, everyday elegance.', productId: 'k1', tone: '#f3ede2' },
];

export const PICKS: Pick[] = [
  { id: 'pk1', productId: 's1', title: ['Ruby', 'Temple'], bg: '#f8ecee' },
  { id: 'pk2', productId: 's2', title: ['Emerald', 'Zari'], bg: '#eef3ee' },
  { id: 'pk3', productId: 'z2', title: ['Banarasi', 'Gold'], bg: '#fbf0dc' },
  { id: 'pk4', productId: 's3', title: ['Peacock', 'Blue'], bg: '#ecf1f4' },
  { id: 'pk5', productId: 's4', title: ['Ivory', 'Elephant'], bg: '#f6efe0' },
];
