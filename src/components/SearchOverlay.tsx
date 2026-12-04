import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { CATEGORIES, CATEGORY_BY_ID } from '../data/categories';
import { filterProducts } from '../lib/catalog';
import { inr } from '../lib/format';
import { Overlay } from './Drawer';
import { ItemImage } from './ItemImage';

export function SearchOverlay() {
  const { panel, setPanel } = useShop();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const open = panel === 'search';
  const close = () => setPanel(null);
  useEffect(() => { if (!open) setQ(''); }, [open]);

  const results = q.trim() ? filterProducts('all', 'featured', q) : [];
  const submit = () => {
    const t = q.trim();
    if (!t) return;
    close();
    navigate(`/shop?q=${encodeURIComponent(t)}`);
  };

  return (
    <Overlay open={open} onClose={close} label="Search" className="overflow-y-auto bg-ivory/[.98]">
      <motion.div initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.5 }} className="mx-auto w-[min(900px,100%-2.25rem)] py-8 sm:py-10">
        <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex items-center gap-3.5 border-b-2 border-ink pb-2">
          <Search size={24} strokeWidth={1.5} aria-hidden />
          <input
            autoFocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search sarees, fabrics, colours"
            aria-label="Search sarees"
            autoComplete="off"
            className="min-w-0 flex-1 border-0 bg-transparent font-serif text-3xl outline-none sm:text-5xl"
          />
          <button type="button" onClick={close} aria-label="Close search" className="grid h-11 w-11 place-items-center rounded-full hover:bg-cream"><X size={22} strokeWidth={1.5} /></button>
        </form>
        <div className="mt-6 grid gap-1" aria-live="polite">
          {!q.trim() && (
            <>
              <p className="mt-2 text-muted">Try “silk”, “red”, “bridal” or “cotton”.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CATEGORIES.map((c) => <Link key={c.id} to={`/shop?category=${c.id}`} onClick={close} className="chip">{c.name}</Link>)}
              </div>
            </>
          )}
          {q.trim() && results.length === 0 && <p className="mt-2 text-muted">No sarees found for “{q.trim()}”.</p>}
          {results.slice(0, 8).map((p) => (
            <Link key={p.id} to={`/product/${p.id}`} onClick={close} className="grid grid-cols-[64px_1fr_auto] items-center gap-4 rounded-xl p-2.5 hover:bg-cream">
              <div className="aspect-[3/4] overflow-hidden rounded-lg"><ItemImage item={p} /></div>
              <div><b className="font-medium">{p.name}</b><small className="block text-muted">{CATEGORY_BY_ID[p.category].name}</small></div>
              <span className="font-medium text-maroon">{inr(p.price)}</span>
            </Link>
          ))}
          {results.length > 0 && (
            <Link to={`/shop?q=${encodeURIComponent(q.trim())}`} onClick={close} className="mt-4 inline-flex items-center gap-2 self-start border-b border-gold pb-1 text-xs font-medium uppercase tracking-[.16em] text-maroon">
              See all {results.length} results <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </motion.div>
    </Overlay>
  );
}
