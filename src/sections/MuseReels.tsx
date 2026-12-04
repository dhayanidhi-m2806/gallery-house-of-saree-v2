import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Pause, Play, X } from 'lucide-react';
import { REELS } from '../data/reels';
import { Carousel3D } from '../components/Carousel3D';
import { Overlay } from '../components/Drawer';
import { ReelScene } from '../components/ReelScene';
import { Reveal } from '../components/Reveal';

const STEP_MS = 5000;

/** Section 8 — five reels on a 3D arc. */
export function MuseReels() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(false);
  const n = REELS.length;

  useEffect(() => {
    if (paused || open) return;
    const t = window.setTimeout(() => setIdx((i) => (i + 1) % n), STEP_MS);
    return () => window.clearTimeout(t);
  }, [idx, paused, open, n]);

  const reel = REELS[idx];

  return (
    <section id="reels" aria-labelledby="h-reels" className="section overflow-hidden bg-white">
      <div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <Reveal>
            <p className="eyebrow">The Muse Reels</p>
            <h2 id="h-reels" className="h2 !text-5xl sm:!text-6xl lg:!text-7xl">Silk, in motion.</h2>
          </Reveal>
          <div className="flex gap-2.5" role="group" aria-label="Reel controls">
            <button type="button" className="round border border-ink/10" aria-label="Previous reel" onClick={() => setIdx((idx + n - 1) % n)}><ChevronLeft size={22} /></button>
            <button type="button" className="round border border-ink/10" aria-label={paused ? 'Resume autoplay' : 'Pause autoplay'} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? <Play size={18} fill="currentColor" /> : <Pause size={18} fill="currentColor" />}
            </button>
            <button type="button" className="round border border-ink/10" aria-label="Next reel" onClick={() => setIdx((idx + 1) % n)}><ChevronRight size={22} /></button>
          </div>
        </div>

        <Carousel3D
          items={REELS}
          index={idx}
          onChange={setIdx}
          label="Saree reels"
          itemLabel={(r) => r.title}
          itemWidth={(w) => (w < 640 ? w * 0.56 : Math.min(270, w * 0.24))}
          aspect={16 / 9}
          spacing={1.08}
          rotate={26}
          depth={150}
          scaleStep={0.1}
          fade={0.2}
          visible={2}
          render={(r, i, d) => {
            const centre = d === 0;
            return (
              <div className={`relative h-full w-full overflow-hidden rounded-[22px] bg-black shadow-[0_30px_50px_-26px_rgba(0,0,0,.65)] ${centre ? 'ring-1 ring-gold/70' : ''}`}>
                <div className="absolute inset-0"><ReelScene reel={r} index={i} playing={centre && !open} /></div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/35" />
                <div className="absolute inset-x-4 top-4 flex items-center justify-between text-[.7rem] font-medium uppercase tracking-[.2em] text-white">
                  <span>Reel {String(i + 1).padStart(2, '0')}</span><span>{r.duration}</span>
                </div>
                {centre && (
                  <button type="button" onClick={() => setOpen(true)} aria-label={`Play ${r.title} full screen`}
                    className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-maroon-d shadow-xl transition hover:scale-110">
                    <Play size={26} fill="currentColor" />
                  </button>
                )}
                <div className="absolute inset-x-4 bottom-5 text-white">
                  <span className="mb-1.5 inline-block rounded-full border border-white/40 px-2.5 py-0.5 text-[.64rem] uppercase tracking-[.18em]">{r.fabric}</span>
                  <h3 className="font-serif text-2xl leading-tight">{r.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-white/80"><MapPin size={13} /> {r.location}</p>
                </div>
                {centre && (
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                    <motion.div key={`${idx}-${paused}`} className="h-full bg-gold" initial={{ width: paused ? '100%' : '0%' }} animate={{ width: '100%' }} transition={{ duration: paused ? 0 : STEP_MS / 1000, ease: 'linear' }} />
                  </div>
                )}
              </div>
            );
          }}
        />
        <p className="mt-2 text-center text-xs uppercase tracking-[.3em] text-muted" aria-live="polite">{reel.title}</p>
      </div>

      <Overlay open={open} onClose={() => setOpen(false)} label="Reel viewer" className="grid place-items-center bg-[#0f0508]/95 p-5">
        <div className="relative aspect-[9/16] h-[min(88vh,860px)] max-w-full overflow-hidden rounded-[18px] bg-black">
          <div className="absolute inset-0"><ReelScene reel={reel} index={idx} playing sound controls /></div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] flex items-center justify-between gap-3 bg-gradient-to-t from-black/85 to-transparent px-5 pb-5 pt-10 text-white">
            <span className="font-serif text-2xl">{reel.title}</span>
            <Link to={`/product/${reel.productId}`} className="btn btn-gold pointer-events-auto !min-h-[42px] !px-[18px] !py-2.5 !text-[.72rem]">View Saree</Link>
          </div>
          <button type="button" aria-label="Close reel" onClick={() => setOpen(false)} className="absolute right-4 top-4 z-[3] grid h-11 w-11 place-items-center rounded-full bg-white/95 text-ink"><X size={20} /></button>
        </div>
      </Overlay>
    </section>
  );
}
