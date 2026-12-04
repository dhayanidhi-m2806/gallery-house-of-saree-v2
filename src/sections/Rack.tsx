import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { CATEGORIES } from '../data/categories';
import { PRODUCTS } from '../data/products';
import { IMAGE_CREDIT, SIZES, STORE } from '../data/store';
import { filterProducts } from '../lib/catalog';
import { inr } from '../lib/format';
import { hasProductPhotos } from '../lib/photos';
import type { Product } from '../types';
import { Overlay } from '../components/Drawer';
import { ItemImage } from '../components/ItemImage';
import { WishButton } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { useRail, RailControls } from '../components/Rail';

/** A garment on a wooden hanger. */
function Hanger({ p, large = false }: { p: Product; large?: boolean }) {
  return (
    <div className="relative flex w-full flex-col items-center">
      <svg viewBox="0 0 200 64" className="relative z-[1] w-[88%]" aria-hidden>
        <path d="M100 3C91 3 88 9 91 14C93 18 100 19 100 25" fill="none" stroke="#2b2b2d" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M8 60Q100 10 192 60Z" fill="#b07c42" stroke="#7c5226" strokeWidth="1.5" />
        <path d="M20 58Q100 22 180 58" fill="none" stroke="#d3a468" strokeWidth="1.5" opacity=".7" />
        <circle cx="100" cy="26" r="3.5" fill="#3a3a3c" stroke="#1b1b1d" />
      </svg>
      <div className={`-mt-2.5 w-[86%] ${large ? 'aspect-[3/4.1]' : 'aspect-[292/494]'}`}>
        <ItemImage item={p} view="hung" fit="contain" alt={p.name} />
      </div>
    </div>
  );
}

/** Sections 5 + 6 — the clothes rail and the lift-off detail view. */
export function Rack() {
  const [filter, setFilter] = useState('all');
  const [hover, setHover] = useState<string | null>(null);
  const [selId, setSelId] = useState<string | null>(null);
  const [view, setView] = useState<'front' | 'back'>('front');
  const [size, setSize] = useState<number | null>(null);
  const { addToCart, setPanel } = useShop();
  const { ref, scroll } = useRail<HTMLDivElement>();

  const items = useMemo(() => filterProducts(filter, 'featured', ''), [filter]);
  const filters = useMemo(
    () => [
      { id: 'all', label: 'All pieces', count: PRODUCTS.length },
      ...CATEGORIES.map((c) => ({ id: c.id as string, label: c.name, count: PRODUCTS.filter((p) => p.category === c.id).length })),
    ],
    [],
  );

  const selIndex = selId ? items.findIndex((p) => p.id === selId) : -1;
  const sel = selIndex >= 0 ? items[selIndex] : null;
  const hovered = hover ? PRODUCTS.find((p) => p.id === hover) : undefined;

  const open = (id: string) => { setSelId(id); setView('front'); setSize(null); };
  const close = () => setSelId(null);
  const move = (d: number) => {
    if (!items.length || selIndex < 0) return;
    setSelId(items[(selIndex + d + items.length) % items.length].id);
    setView('front');
    setSize(null);
  };

  useEffect(() => {
    if (!sel) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel?.id, items]);

  // if the open piece is filtered away, close the detail
  useEffect(() => { if (selId && selIndex < 0) setSelId(null); }, [selId, selIndex]);

  return (
    <section id="rack" aria-labelledby="h-rack" className="section overflow-hidden bg-white">
      <div className="wrap">
        <Reveal className="mb-8 text-center sm:mb-10">
          <p className="eyebrow">The Rack</p>
          <h2 id="h-rack" className="h2 !text-5xl sm:!text-6xl lg:!text-7xl">Every silk, on the rail.</h2>
        </Reveal>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Filter the rack" className="scroll-x min-w-0 flex-1 gap-2 p-0.5">
            {filters.map((f) => (
              <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label} <span className="ml-1 opacity-70">{f.count}</span>
              </button>
            ))}
          </div>
          <p className="text-xs uppercase tracking-[.2em] text-muted" aria-live="polite">Explore the collection · {items.length} pieces</p>
        </div>
      </div>

      <div ref={ref} tabIndex={0} aria-label="Clothes rail" className="scroll-x block overflow-x-auto pb-6">
        <ul className="relative m-0 flex min-w-max list-none items-start gap-1 px-[max(1.125rem,calc((100vw-1280px)/2+3.5rem))] pb-2 pt-8">
          <li aria-hidden className="rod pointer-events-none absolute inset-x-0 top-[48px] h-[9px] rounded-full" />
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((p) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, x: 90 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -90 }}
                transition={{ type: 'spring', stiffness: 200, damping: 26 }}
                className={`relative w-[150px] shrink-0 sm:w-[176px] ${hover === p.id ? 'z-20' : 'z-10'}`}
              >
                <motion.button
                  type="button"
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(p.id)}
                  onBlur={() => setHover(null)}
                  onClick={() => open(p.id)}
                  whileHover={{ scale: 1.1, y: -8 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  aria-label={`${p.name}, ${inr(p.price)} — take off the rail`}
                  className="block w-full origin-top"
                >
                  {selId === p.id ? <div className="aspect-[3/5.2] w-full" /> : (
                    <motion.div layoutId={`piece-${p.id}`}><Hanger p={p} /></motion.div>
                  )}
                </motion.button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      <div className="wrap">
        <div className="min-h-[3.5rem] text-center" aria-live="polite">
          {hovered ? (
            <>
              <p className="text-[.78rem] font-medium uppercase tracking-[.3em] text-maroon-d">{hovered.name}</p>
              <p className="font-serif text-2xl text-maroon">{inr(hovered.price)}</p>
            </>
          ) : (
            <p className="text-sm text-muted">Hover a hanger for its name and price, click to take it off the rail.</p>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          {(hasProductPhotos() ? IMAGE_CREDIT : 'Illustrative artwork') && <span>{hasProductPhotos() ? IMAGE_CREDIT : 'Illustrative artwork'}</span>}
          <RailControls onScroll={scroll} />
        </div>
      </div>

      <Overlay open={!!sel} onClose={close} label={sel ? `${sel.name} detail` : 'Detail'} className="grid place-items-center bg-white/55 p-4 backdrop-blur-xl">
        {sel && (
          <div className="relative flex max-h-full w-full max-w-[560px] flex-col items-center overflow-y-auto py-6 text-center">
            <button type="button" onClick={close} className="fixed right-5 top-5 z-[5] rounded-full bg-white px-5 py-2.5 text-[.78rem] font-medium uppercase tracking-[.14em] shadow-md hover:bg-cream">Close ×</button>
            <button type="button" onClick={() => move(-1)} aria-label="Previous piece" className="round fixed left-3 top-1/2 z-[5] -translate-y-1/2 sm:left-8"><ChevronLeft size={22} /></button>
            <button type="button" onClick={() => move(1)} aria-label="Next piece" className="round fixed right-3 top-1/2 z-[5] -translate-y-1/2 sm:right-8"><ChevronRight size={22} /></button>

            <motion.div layoutId={`piece-${sel.id}`} className="w-[min(62vw,300px)]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={view} initial={{ opacity: 0, rotateY: 70 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: -70 }} transition={{ duration: 0.3 }}>
                  <div className="relative flex w-full flex-col items-center">
                    <svg viewBox="0 0 200 64" className="relative z-[1] w-[88%]" aria-hidden>
                      <path d="M100 3C91 3 88 9 91 14C93 18 100 19 100 25" fill="none" stroke="#b8b8b8" strokeWidth="3.2" strokeLinecap="round" />
                      <path d="M8 60Q100 10 192 60Z" fill="#b07c42" stroke="#7c5226" strokeWidth="1.5" />
                      <circle cx="100" cy="26" r="3.5" fill="#d9d9d9" stroke="#8c8c8c" />
                    </svg>
                    <div className="-mt-2.5 aspect-[3/4.1] w-[92%]"><ItemImage item={sel} view={view} tone="none" fit="contain" alt={`${sel.name} — ${view} view`} /></div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mt-3 w-full">
              <h3 className="font-sans text-sm font-medium uppercase tracking-[.3em] text-maroon-d sm:text-base">{sel.name}</h3>
              <p className="mt-1 font-serif text-3xl font-semibold text-maroon">{inr(sel.price)}</p>
              <div role="group" aria-label="View" className="mx-auto mt-4 inline-flex rounded-full border border-ink/15 bg-white p-1">
                {(['front', 'back'] as const).map((v) => (
                  <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
                    className={`rounded-full px-6 py-2 text-[.74rem] font-medium uppercase tracking-[.16em] transition ${view === v ? 'bg-maroon text-white' : 'hover:bg-cream'}`}>{v}</button>
                ))}
              </div>
              <div role="group" aria-label="Size" className="mt-4 flex flex-wrap justify-center gap-2">
                {SIZES.map((s) => (
                  <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)}
                    className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 text-sm transition hover:border-maroon aria-pressed:border-maroon aria-pressed:bg-maroon aria-pressed:text-white">{s}</button>
                ))}
              </div>
              <div className="mt-5 flex items-stretch justify-center gap-3">
                <button type="button" disabled={size === null}
                  onClick={() => { if (size !== null) { addToCart(sel.id, 1, size); close(); setPanel('cart'); } }}
                  className="btn btn-primary min-w-[220px]">
                  {size === null ? 'Select a size' : `Add to bag · Size ${size}`}
                </button>
                <WishButton id={sel.id} name={sel.name} className="grid h-[48px] w-[48px] place-items-center rounded-full border border-ink/15 bg-white transition hover:border-maroon" />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm">
                <a href={`tel:${STORE.phoneTel}`} className="border-b border-gold text-maroon" title="Call the store to check stock">See availability</a>
                <Link to={`/product/${sel.id}`} onClick={close} className="text-muted underline underline-offset-4 hover:text-maroon">Full details</Link>
              </div>
            </motion.div>
          </div>
        )}
      </Overlay>
    </section>
  );
}
