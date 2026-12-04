import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ITEM_BY_ID } from '../data/looks';
import type { Item } from '../types';
import { clamp } from '../lib/format';

/** A cart line. Same saree in two sizes = two lines. */
export interface Line { key: string; id: string; q: number; size?: number }
export interface DetailedLine { key: string; item: Item; q: number; size?: number }
export type Panel = 'cart' | 'wish' | 'search' | 'menu' | null;

interface ShopCtx {
  lines: DetailedLine[];
  count: number;
  total: number;
  wish: string[];
  isWished: (id: string) => boolean;
  toggleWish: (id: string) => void;
  addToCart: (id: string, q?: number, size?: number) => void;
  setQty: (key: string, q: number) => void;
  removeLine: (key: string) => void;
  panel: Panel;
  setPanel: (p: Panel) => void;
  orderOpen: boolean;
  setOrderOpen: (o: boolean) => void;
  toast: { id: number; msg: string } | null;
  notify: (msg: string) => void;
}

const Ctx = createContext<ShopCtx | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
}

const lineKey = (id: string, size?: number) => (size ? `${id}|${size}` : id);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Line[]>(() =>
    load<Line[]>('gallery.cart.v3', []).filter((l) => l && ITEM_BY_ID[l.id] && l.q > 0 && l.key));
  const [wish, setWish] = useState<string[]>(() =>
    load<string[]>('gallery.wish.v3', []).filter((id) => ITEM_BY_ID[id]));
  const [panel, setPanel] = useState<Panel>(null);
  const [orderOpen, setOrderOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null);
  const timer = useRef<number>();

  useEffect(() => save('gallery.cart.v3', cart), [cart]);
  useEffect(() => save('gallery.wish.v3', wish), [wish]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const notify = useCallback((msg: string) => {
    setToast({ id: Date.now(), msg });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const addToCart = useCallback((id: string, q = 1, size?: number) => {
    const item = ITEM_BY_ID[id];
    if (!item) return;
    const key = lineKey(id, size);
    setCart((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, q: clamp(l.q + q, 1, 20) } : l));
      return [...prev, { key, id, q: clamp(q, 1, 20), size }];
    });
    notify(`Added to your bag — ${item.name}${size ? ` (size ${size})` : ''}`);
  }, [notify]);

  const setQty = useCallback((key: string, q: number) => {
    setCart((prev) => prev.map((l) => (l.key === key ? { ...l, q: clamp(q, 1, 20) } : l)));
  }, []);
  const removeLine = useCallback((key: string) => setCart((prev) => prev.filter((l) => l.key !== key)), []);

  const toggleWish = useCallback((id: string) => {
    setWish((prev) => {
      const on = prev.includes(id);
      notify(on ? 'Removed from wishlist' : 'Saved to your wishlist');
      return on ? prev.filter((x) => x !== id) : [...prev, id];
    });
  }, [notify]);

  const value = useMemo<ShopCtx>(() => {
    const lines = cart.map((l) => ({ key: l.key, item: ITEM_BY_ID[l.id], q: l.q, size: l.size }));
    return {
      lines,
      count: lines.reduce((n, l) => n + l.q, 0),
      total: lines.reduce((n, l) => n + l.q * l.item.price, 0),
      wish,
      isWished: (id) => wish.includes(id),
      toggleWish, addToCart, setQty, removeLine,
      panel, setPanel, orderOpen, setOrderOpen, toast, notify,
    };
  }, [cart, wish, panel, orderOpen, toast, toggleWish, addToCart, setQty, removeLine, notify]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShop(): ShopCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useShop must be used inside <ShopProvider>');
  return c;
}
