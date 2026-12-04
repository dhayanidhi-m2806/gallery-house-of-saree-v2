import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { BUNDLES, ITEM_BY_ID, LOOKS } from '../data/looks';
import { PRODUCT_BY_ID } from '../data/products';
import { BUNDLE_DISCOUNT } from '../data/store';
import { inr } from '../lib/format';
import { isProduct } from '../types';
import { Artwork, ItemImage, Photo } from '../components/ItemImage';
import { Carousel3D } from '../components/Carousel3D';
import { WishButton } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';

/** Section 3 — eight full-length looks on a white stage; centre sharp, sides blurred. */
export function TryTheLook() {
  const [idx, setIdx] = useState(0);
  const { addToCart, setPanel } = useShop();
  const look = LOOKS[idx];
  const bundle = BUNDLES.find((b) => b.id === look.bundleId)!;
  const items = look.itemIds.map((id) => ITEM_BY_ID[id]);
  const off = Math.round(BUNDLE_DISCOUNT * 100);
  const go = (d: number) => setIdx((idx + d + LOOKS.length) % LOOKS.length);

  return (
    <section id="try" aria-labelledby="h-try" className="section bg-white">
      <div className="wrap">
        <Reveal className="mb-4 text-center sm:mb-12">
          <p className="eyebrow">Eight looks, styled head to toe</p>
          <h2 id="h-try" className="h2 !text-[2.5rem] sm:!text-6xl lg:!text-7xl">Try the Look<span className="text-gold">.</span></h2>
        </Reveal>

        <div className="grid items-center gap-5 sm:gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
          <div>
            <div className="relative rounded-[2rem] bg-white">
              <Carousel3D
                items={LOOKS}
                index={idx}
                onChange={setIdx}
                label="Styled looks"
                itemLabel={(l) => l.title}
                itemWidth={(w) => (w < 640 ? w * 0.54 : Math.min(300, w * 0.38))}
                aspect={1.62}
                spacing={0.82}
                scaleStep={0.13}
                blur={3.5}
                fade={0.3}
                visible={2}
                render={(l, _i, d) => {
                  const saree = PRODUCT_BY_ID[l.sareeId];
                  return (
                    <div className="relative h-full w-full">
                      <div className="h-full w-full">
                        <Photo name={`look-${l.id}`} alt={`${l.title}: ${saree.name} styled look`} className="object-top"
                          fallback={<Artwork item={saree} view="drape" tone="#ffffff" fit="contain" />} />
                      </div>
                      {d === 0 && <div aria-hidden className="absolute -bottom-1 left-1/2 h-4 w-3/4 -translate-x-1/2 rounded-[50%] bg-black/10 blur-md" />}
                    </div>
                  );
                }}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
              <button type="button" className="round border border-ink/10" aria-label="Previous look" onClick={() => go(-1)}><ChevronLeft size={22} /></button>
              <p className="min-w-[15ch] text-center text-sm tracking-[.14em] text-ink" aria-live="polite">
                <b className="font-medium">{idx + 1} of {LOOKS.length}</b> · {look.title}
              </p>
              <button type="button" className="round border border-ink/10" aria-label="Next look" onClick={() => go(1)}><ChevronRight size={22} /></button>
            </div>
            <p className="mt-3 text-center text-xs uppercase tracking-[.3em] text-muted">Scroll or drag</p>
          </div>

          <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-lift sm:p-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={look.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <p className="eyebrow !mb-1">In this look</p>
                <h3 className="text-3xl text-maroon-d sm:text-4xl">{look.title}</h3>
                <p className="mb-4 mt-1 text-sm text-muted">{look.note}</p>
                <ul className="m-0 list-none p-0">
                  {items.map((item) => (
                    <li key={item.id} className="grid grid-cols-[52px_1fr_auto] items-center gap-3 border-t border-ink/10 py-2.5">
                      <div className="aspect-square overflow-hidden rounded-lg bg-cream"><ItemImage item={item} /></div>
                      <div className="min-w-0 leading-snug">
                        <span className="block truncate text-[.95rem] font-medium">
                          {isProduct(item) ? <Link to={`/product/${item.id}`} className="hover:text-maroon">{item.name}</Link> : item.name}
                        </span>
                        <span className="text-sm text-maroon">{inr(item.price)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <WishButton id={item.id} name={item.name} className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 transition hover:border-maroon" />
                        <button type="button" aria-label={`Add ${item.name} to bag`} onClick={() => addToCart(item.id)}
                          className="grid h-9 w-9 place-items-center rounded-full bg-maroon text-white transition hover:bg-maroon-d"><Plus size={17} /></button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-end justify-between border-t border-ink pt-4">
                  <div>
                    <span className="mb-1 inline-block rounded-full bg-gold/15 px-3 py-0.5 text-[.7rem] font-medium uppercase tracking-[.14em] text-maroon">Bundle · {off}% off</span>
                    <div className="text-sm text-muted line-through">{inr(bundle.listPrice)}</div>
                  </div>
                  <b className="font-serif text-4xl font-semibold text-maroon">{inr(bundle.price)}</b>
                </div>
                <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => { addToCart(bundle.id); setPanel('cart'); }}>
                  Add full look to bag
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
