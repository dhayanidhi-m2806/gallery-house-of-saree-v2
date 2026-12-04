import { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PRODUCT_BY_ID, PRODUCTS } from '../data/products';
import { showroomArt } from '../lib/artwork';
import { useSectionNav } from '../hooks/useSectionNav';
import { Photo } from '../components/ItemImage';

const ease = [0.2, 0.7, 0.2, 1] as const;
const TICKER = ['TRY THE LOOK', 'PURE ZARI', 'BRIDAL', 'THE RACK', 'PICK A SILK', 'SILK, IN MOTION', 'KANCHIPURAM', 'BANARASI'];

function Ticker() {
  const group = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden}>
      {TICKER.map((t) => (
        <span key={t} className="flex items-center text-[.8rem] font-medium tracking-[.34em] text-gold-l sm:text-[.9rem]">
          <span className="px-6 sm:px-9">{t}</span>
          <span aria-hidden className="text-[.6rem] text-gold">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee overflow-hidden bg-maroon py-4" role="marquee" aria-label="Sections: try the look, pure zari, bridal">
      <div className="marquee-track flex w-max">{group(false)}{group(true)}{group(true)}{group(true)}</div>
    </div>
  );
}

/** Vector showroom shown until a real hero photograph (hero-1) is added. */
function Showroom() {
  const html = useMemo(
    () => showroomArt(PRODUCTS.filter((p) => p.category !== 'blouse').map((p) => p.palette),
      [PRODUCT_BY_ID.b1.palette, PRODUCT_BY_ID.s1.palette, PRODUCT_BY_ID.s4.palette]),
    [],
  );
  return <div className="art h-full w-full" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const goTo = useSectionNav();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const words = ['Woven', 'for the', 'Divine.'];

  return (
    <section ref={ref} aria-labelledby="hero-title">
      <div className="relative isolate flex min-h-[86svh] items-end sm:min-h-[100svh] overflow-hidden bg-maroon-d">
        <motion.div style={{ y: bgY }} className="absolute inset-[-6%_0] -z-10">
          <Photo name="hero-1" priority alt="A grand saree showroom with mannequins and silk-stacked shelves" fallback={<Showroom />} />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/40 to-black/10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

        <div className="wrap pb-10 pt-28 sm:pb-24 sm:pt-36">
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.8 }}
            className="eyebrow !text-gold-l">GALLERY · House of Saree</motion.p>
          <h1 id="hero-title" className="max-w-[12ch] text-[3.1rem] font-semibold leading-[.95] text-white sm:text-8xl lg:text-[8.2rem]">
            {words.map((w, i) => (
              <span key={w} className="block overflow-hidden pb-[.06em]">
                <motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, delay: 1.5 + i * 0.14, ease }}>{w}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2, duration: 0.9 }}
            className="mb-6 mt-4 max-w-[44ch] text-base sm:mb-9 sm:mt-6 sm:text-lg text-white/85">
            Silk and zari in the spirit of Kanchipuram’s temple looms, draped for every vow and every festival.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.15, duration: 0.9 }} className="flex flex-wrap gap-3.5">
            <button type="button" onClick={() => goTo('try')} className="btn bg-maroon text-white hover:-translate-y-0.5 hover:bg-maroon-d">
              Try the Look <ArrowRight size={18} />
            </button>
            <button type="button" onClick={() => goTo('rack')} className="btn bg-white text-maroon-d hover:-translate-y-0.5 hover:bg-gold-l">
              Browse the Rack <ArrowRight size={18} />
            </button>
          </motion.div>
        </div>
      </div>
      <Ticker />
    </section>
  );
}
