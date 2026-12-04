import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { BRIDAL, discountPct } from '../data/products';
import { inr } from '../lib/format';
import { Carousel3D } from '../components/Carousel3D';
import { ItemImage } from '../components/ItemImage';
import { WishButton } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';

/** Section 9 — bridal sarees in arch-topped cards on a curved carousel. */
export function Bridal() {
  const [idx, setIdx] = useState(0);
  const { addToCart, setPanel } = useShop();
  const n = BRIDAL.length;
  const cur = BRIDAL[idx];
  const off = discountPct(cur);

  return (
    <section id="bridal" aria-labelledby="h-bridal" className="section overflow-hidden bg-white">
      <div className="wrap">
        <Reveal className="mb-8 text-center sm:mb-10">
          <p className="eyebrow">For the muhurtham and every vow after</p>
          <h2 id="h-bridal" className="h2 !text-5xl sm:!text-6xl lg:!text-7xl">The Bridal Collection</h2>
        </Reveal>

        <div className="relative">
          <Carousel3D
            items={BRIDAL}
            index={idx}
            onChange={setIdx}
            label="Bridal sarees"
            itemLabel={(p) => p.name}
            itemWidth={(w) => (w < 640 ? w * 0.6 : Math.min(300, w * 0.26))}
            aspect={1.5}
            spacing={1.04}
            rotate={18}
            depth={130}
            scaleStep={0.1}
            blur={0.8}
            fade={0.3}
            visible={2}
            render={(p, _i, d) => {
              const pct = discountPct(p);
              return (
                <div className={`relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-2xl border-[5px] bg-cream shadow-[0_28px_44px_-26px_rgba(63,13,28,.55)] transition-colors duration-500 ${d === 0 ? 'border-gold' : 'border-white'}`}>
                  <ItemImage item={p} view="drape" tone="#f6efe0" />
                  {pct > 0 && (
                    <span className="absolute right-3 top-[26%] z-[2] rounded-full bg-maroon px-3 py-1 text-[.7rem] font-medium uppercase tracking-[.12em] text-white">{pct}% off</span>
                  )}
                </div>
              );
            }}
          />
          <button type="button" className="round absolute left-0 top-[42%] z-20 border border-ink/10" aria-label="Previous saree" onClick={() => setIdx((idx + n - 1) % n)}><ChevronLeft size={22} /></button>
          <button type="button" className="round absolute right-0 top-[42%] z-20 border border-ink/10" aria-label="Next saree" onClick={() => setIdx((idx + 1) % n)}><ChevronRight size={22} /></button>
        </div>

        <div className="mx-auto mt-4 max-w-[560px] text-center" aria-live="polite">
          <h3 className="font-serif text-3xl text-maroon-d sm:text-4xl">
            <Link to={`/product/${cur.id}`} className="hover:text-maroon">{cur.name}</Link>
          </h3>
          <p className="mt-1 text-sm text-muted">{[cur.fabric, cur.palluNote].filter(Boolean).join(' · ')}</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-gold">
            {inr(cur.price)}
            {off > 0 && cur.mrp && <span className="ml-3 text-base font-normal text-muted line-through">{inr(cur.mrp)}</span>}
          </p>
          <div className="mt-4 flex items-stretch justify-center gap-3">
            <button type="button" className="btn btn-primary min-w-[200px]" onClick={() => { addToCart(cur.id); setPanel('cart'); }}>Add to cart</button>
            <WishButton id={cur.id} name={cur.name} className="grid h-[48px] w-[48px] place-items-center rounded-full border border-ink/15 bg-white transition hover:border-maroon" />
          </div>
        </div>
      </div>
    </section>
  );
}
