import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { photo, video } from '../lib/photos';
import { ItemImage } from '../components/ItemImage';
import { Reveal } from '../components/Reveal';

const SAREES = PRODUCTS.filter((p) => p.category !== 'blouse');
const TONES = ['#f6efe0', '#f8ecee', '#eef3ee', '#f4ecf0', '#fbf0dc'];

/** Lifestyle photo slot `lifestyle-N`, falling back to saree artwork. */
function Shot({ n }: { n: number }) {
  const src = photo(`lifestyle-${n}`);
  const p = SAREES[(n * 3) % SAREES.length];
  return (
    <div className="mb-4 aspect-[3/4] w-full overflow-hidden rounded-2xl bg-cream">
      {src ? <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> :
        <ItemImage item={p} view={n % 2 ? 'drape' : 'front'} tone={TONES[n % TONES.length]} alt="" />}
    </div>
  );
}

function Column({ start, reverse }: { start: number; reverse?: boolean }) {
  const ids = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => start + i);
  return (
    <div className="fade-y h-[620px] overflow-hidden" aria-hidden>
      <div className={reverse ? 'col-down' : 'col-up'}>
        {ids.map((n) => <Shot key={n} n={n} />)}
        {ids.map((n) => <Shot key={`b${n}`} n={n} />)}
      </div>
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const c = 'pointer-events-none absolute h-5 w-5 border-gold';
  return (
    <div className="relative border border-gold/70 p-2 sm:p-3">
      <span className={`${c} -left-1 -top-1 border-l-2 border-t-2`} />
      <span className={`${c} -right-1 -top-1 border-r-2 border-t-2`} />
      <span className={`${c} -bottom-1 -left-1 border-b-2 border-l-2`} />
      <span className={`${c} -bottom-1 -right-1 border-b-2 border-r-2`} />
      {children}
    </div>
  );
}

/** Fallback "film": a slow crossfade of saree drapes, shown until muse-film.mp4 is added. */
function FilmFallback() {
  const frames = [PRODUCTS.find((p) => p.id === 's1')!, PRODUCTS.find((p) => p.id === 'b1')!, PRODUCTS.find((p) => p.id === 'z2')!, PRODUCTS.find((p) => p.id === 's4')!];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setI((n) => (n + 1) % frames.length), 3200);
    return () => window.clearInterval(t);
  }, [frames.length]);
  return (
    <div className="absolute inset-0 bg-maroon-d">
      <AnimatePresence initial={false}>
        <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1.18 }} exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1 }, scale: { duration: 4.5, ease: 'linear' } }}>
          <div className="mx-auto h-full w-[46%] min-w-[220px]"><ItemImage item={frames[i]} view="drape" tone="none" fit="contain" alt="" /></div>
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
      <p className="absolute bottom-5 left-0 right-0 text-center font-serif text-2xl text-white/90 sm:text-4xl">GALLERY · House of Saree</p>
    </div>
  );
}

/** Section 7 — the muse film, framed in gold, flanked by scrolling lifestyle columns. */
export function MuseFilm() {
  const src = video('muse-film');
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  useEffect(() => { if (ref.current) ref.current.muted = !sound; }, [sound]);

  return (
    <section id="film" aria-labelledby="h-film" className="section overflow-hidden bg-white">
      <div className="wrap">
        <Reveal className="mb-10 text-center sm:mb-14">
          <p className="eyebrow">The Muse Film</p>
          <h2 id="h-film" className="text-6xl font-semibold leading-none sm:text-7xl lg:text-8xl"><span className="text-gradient">Feel the drape</span></h2>
        </Reveal>
        <div className="grid items-center gap-6 md:grid-cols-[1fr_minmax(0,820px)_1fr]">
          <div className="hidden md:block"><Column start={1} /></div>
          <Reveal>
            <Frame>
              <div className="relative aspect-video overflow-hidden bg-black">
                {src ? (
                  <>
                    <video ref={ref} src={src} poster={photo('muse-film-poster') ?? photo('muse-film')} autoPlay loop muted playsInline className="h-full w-full object-cover" />
                    <button type="button" onClick={() => setSound((s) => !s)} aria-pressed={sound}
                      className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-[.72rem] font-medium uppercase tracking-[.14em] text-white backdrop-blur transition hover:bg-black/75">
                      {sound ? <Volume2 size={16} /> : <VolumeX size={16} />} {sound ? 'Sound on' : 'Sound off'}
                    </button>
                  </>
                ) : <FilmFallback />}
              </div>
            </Frame>
          </Reveal>
          <div className="hidden md:block"><Column start={9} reverse /></div>
        </div>
        <div className="mt-10 text-center sm:mt-14">
          <Link to="/shop" className="btn btn-primary">Purchase the Collection</Link>
        </div>
      </div>
    </section>
  );
}
