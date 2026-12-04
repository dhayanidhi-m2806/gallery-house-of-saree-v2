import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useSectionNav } from '../hooks/useSectionNav';
import { Drawer, PanelHeader } from './Drawer';

const SECTIONS = [
  { id: 'moods', label: 'Archive' },
  { id: 'try', label: 'Try the Look' },
  { id: 'rack', label: 'The Rack' },
  { id: 'reels', label: 'Reels' },
  { id: 'bridal', label: 'Bridal' },
] as const;

/** Floating glass-pill navigation: clear over the hero, solid once scrolled or on inner pages. */
export function Header() {
  const { count, wish, setPanel, panel } = useShop();
  const { pathname } = useLocation();
  const goTo = useSectionNav();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 60);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const clear = pathname === '/' && !scrolled;
  const shell = clear
    ? 'border-white/25 bg-white/10 text-white shadow-[0_8px_32px_rgba(0,0,0,.18)]'
    : 'border-ink/10 bg-white/85 text-ink shadow-[0_10px_30px_-12px_rgba(63,13,28,.35)]';
  const tool = 'relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-black/10';
  const badge = 'absolute right-0 top-0 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-gold px-1 text-[.64rem] font-medium text-white';
  const link = 'whitespace-nowrap rounded-full px-3 py-2 text-[.74rem] font-medium uppercase tracking-[.16em] transition hover:bg-black/10';

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex justify-center px-3 sm:top-4">
        <div className={`pointer-events-auto flex h-14 w-full max-w-[1180px] items-center justify-between gap-2 rounded-full border pl-3 pr-2 backdrop-blur-xl transition-colors duration-500 sm:h-16 sm:pl-6 ${shell}`}>
          <button type="button" className={`${tool} lg:hidden`} aria-label="Open menu" aria-expanded={panel === 'menu'} onClick={() => setPanel('menu')}>
            <Menu size={22} strokeWidth={1.5} />
          </button>
          <Link to="/" aria-label="GALLERY House of Saree — home" className="flex flex-col items-center leading-none lg:items-start">
            <b className="font-serif text-[1.3rem] font-semibold tracking-[.3em] sm:text-[1.55rem]">GALLERY</b>
            <small className={`mt-1 text-[.45rem] font-medium tracking-[.4em] sm:text-[.5rem] ${clear ? 'text-gold-l' : 'text-gold'}`}>HOUSE OF SAREE</small>
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
            {SECTIONS.map((s) => <button key={s.id} type="button" onClick={() => goTo(s.id)} className={link}>{s.label}</button>)}
            <Link to="/shop" className={link}>Shop</Link>
            <Link to="/fletting" className={link}>Fletting</Link>
          </nav>
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button type="button" className={tool} aria-label="Search sarees" onClick={() => setPanel('search')}><Search size={20} strokeWidth={1.5} /></button>
            <button type="button" className={tool} aria-label={`Wishlist, ${wish.length} saved`} onClick={() => setPanel('wish')}>
              <Heart size={20} strokeWidth={1.5} />{wish.length > 0 && <span className={badge}>{wish.length}</span>}
            </button>
            <button type="button" className={tool} aria-label={`Shopping bag, ${count} items`} onClick={() => setPanel('cart')}>
              <ShoppingBag size={20} strokeWidth={1.5} />{count > 0 && <span className={badge}>{count}</span>}
            </button>
            <button type="button" onClick={() => goTo('visit')}
              className={`ml-1 hidden rounded-full px-5 py-2.5 text-[.72rem] font-medium uppercase tracking-[.14em] transition md:block ${clear ? 'bg-white text-maroon-d hover:bg-gold-l' : 'bg-maroon text-white hover:bg-maroon-d'}`}>
              Visit the Store
            </button>
          </div>
        </div>
      </header>
      <MenuDrawer />
    </>
  );
}

function MenuDrawer() {
  const { panel, setPanel } = useShop();
  const goTo = useSectionNav();
  const close = () => setPanel(null);
  const row = 'border-b border-ink/15 py-2.5 text-left font-serif text-[1.9rem] text-maroon-d';
  return (
    <Drawer open={panel === 'menu'} onClose={close} label="Menu" side="left">
      <PanelHeader title="Menu" onClose={close} />
      <nav className="flex flex-col px-6 pt-2" aria-label="Mobile">
        {SECTIONS.map((s) => <button key={s.id} type="button" className={row} onClick={() => { close(); goTo(s.id); }}>{s.label}</button>)}
        <Link to="/shop" onClick={close} className={row}>Shop all</Link>
        <Link to="/fletting" onClick={close} className={row}>Saree Fletting</Link>
        <button type="button" className={row} onClick={() => { close(); goTo('visit'); }}>Visit the Store</button>
        <button type="button" className={row} onClick={() => setPanel('search')}>Search</button>
      </nav>
    </Drawer>
  );
}
