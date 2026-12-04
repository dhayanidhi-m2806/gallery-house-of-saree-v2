import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { PICKS } from '../data/moods';
import { PRODUCT_BY_ID } from '../data/products';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { inr } from '../lib/format';
import { ItemImage, Photo } from '../components/ItemImage';
import { WishButton } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { Tilt } from '../components/Tilt';

function PickCard({ index, fan }: { index: number; fan: boolean }) {
  const pick = PICKS[index];
  const p = PRODUCT_BY_ID[pick.productId];
  const { addToCart } = useShop();
  const [drops, setDrops] = useState(0);
  const mid = (PICKS.length - 1) / 2;
  const rel = index - mid;
  const style = fan
    ? { rotate: rel * 6, y: Math.abs(rel) ** 2 * 16, marginLeft: index === 0 ? 0 : -58, zIndex: 10 - Math.abs(Math.round(rel)) }
    : undefined;

  return (
    <motion.li
      className="m-0 shrink-0 snap-center list-none"
      style={style}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay: index * 0.08 }}
    >
      <Tilt max={9}>
        <motion.div whileTap={{ scale: 0.95 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }}
          className="relative aspect-[3/4.7] w-[min(60vw,270px)] overflow-hidden rounded-[28px] shadow-[0_30px_50px_-26px_rgba(0,0,0,.6)] lg:w-[250px] xl:w-[262px]"
          >
          <div className="absolute inset-0" style={{ background: pick.bg }} />
          <div aria-hidden className="absolute inset-x-0 top-[6%] z-0 select-none text-center font-display text-[3.3rem] font-bold uppercase leading-[.86] tracking-tight text-white/90 sm:text-[5rem]">
            {pick.title[0]}<br />{pick.title[1]}
          </div>
          <div className="absolute inset-x-0 bottom-0 top-[14%] z-[1] [filter:drop-shadow(0_16px_14px_rgba(0,0,0,.4))]">
            <Photo name={`pick-${index + 1}`} alt={`${p.name} on a model`} className="object-contain object-bottom"
              fallback={<ItemImage item={p} view="drape" tone="none" fit="contain" />} />
          </div>
          <Link to={`/product/${p.id}`} aria-label={`View ${p.name}`} className="absolute inset-0 z-[2]" />
          <div className="absolute right-3 top-3 z-[3]">
            <WishButton id={p.id} name={p.name} className="grid h-10 w-10 place-items-center rounded-full bg-white/95 transition hover:scale-110" />
          </div>
          <div className="absolute bottom-4 left-5 z-[3] text-white">
            <div className="text-[.68rem] uppercase tracking-[.2em] text-white/75">{p.fabric}</div>
            <div className="text-xl font-medium">{inr(p.price)}</div>
          </div>
          <div className="absolute bottom-3.5 right-3.5 z-[3]">
            {drops > 0 && (
              <motion.span key={drops} aria-hidden initial={{ y: -46, opacity: 1, scale: 1 }} animate={{ y: 14, opacity: 0, scale: 0.4 }} transition={{ duration: 0.7 }}
                className="pointer-events-none absolute left-1/2 top-0 h-6 w-6 -translate-x-1/2 rounded-full border-2 border-white" style={{ background: p.palette.body }} />
            )}
            <motion.button type="button" whileTap={{ scale: 0.85 }} aria-label={`Add ${p.name} to bag`}
              onClick={() => { addToCart(p.id); setDrops((d) => d + 1); }}
              className="grid h-12 w-12 place-items-center rounded-full bg-black text-white shadow-lg transition hover:bg-maroon-d"><Plus size={22} /></motion.button>
          </div>
        </motion.div>
      </Tilt>
    </motion.li>
  );
}

/** Section 4 — a fanned arc of bold, tilting silk cards. */
export function PickASilk() {
  const fan = useMediaQuery('(min-width: 1024px)');
  return (
    <section id="silk" aria-labelledby="h-silk" className="section overflow-hidden bg-white !pb-12 sm:!pb-20">
      <div className="wrap">
        <Reveal className="mb-5 text-center sm:mb-14">
          <p className="eyebrow">Five silks, five moods</p>
          <h2 id="h-silk" className="h2 !text-[2.5rem] sm:!text-6xl lg:!text-7xl">Pick a Silk</h2>
        </Reveal>
      </div>
      <ul className={`m-0 flex p-0 ${fan ? 'justify-center pb-12 pt-4' : 'scroll-x gap-4 px-[1.125rem] pb-8'}`} aria-label="Silk sarees">
        {PICKS.map((_, i) => <PickCard key={PICKS[i].id} index={i} fan={fan} />)}
      </ul>
      <p className="text-center text-sm italic text-muted">Tilt a card, press it, poke the silk.</p>
    </section>
  );
}
