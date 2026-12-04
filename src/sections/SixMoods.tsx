import { Link } from 'react-router-dom';
import { MOODS } from '../data/moods';
import { PRODUCT_BY_ID } from '../data/products';
import { Artwork, Photo } from '../components/ItemImage';
import { ImageReveal, Reveal } from '../components/Reveal';

/** Gopuram (temple-arch) outline in a 0–100 box. */
const ARCH = 'M0 100V42C0 30 14 26 22 17C30 9 44 7 50 0C56 7 70 9 78 17C86 26 100 30 100 42V100Z';
/** The same outline in 0–1 units for clip-path. */
const ARCH_CLIP = 'M0 1V.42C0 .3 .14 .26 .22 .17C.3 .09 .44 .07 .5 0C.56 .07 .7 .09 .78 .17C.86 .26 1 .3 1 .42V1Z';

function Defs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <linearGradient id="gold-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1d99a" />
          <stop offset=".45" stopColor="#b8924f" />
          <stop offset="1" stopColor="#8a6a2f" />
        </linearGradient>
        <clipPath id="gopuram" clipPathUnits="objectBoundingBox"><path d={ARCH_CLIP} /></clipPath>
      </defs>
    </svg>
  );
}

function Finial() {
  return (
    <svg viewBox="0 0 32 44" className="absolute left-1/2 top-0 h-9 w-7 -translate-x-1/2" aria-hidden>
      <path d="M16 0L19.5 8L16 13L12.5 8Z" fill="url(#gold-g)" />
      <circle cx="16" cy="18" r="4" fill="url(#gold-g)" />
      <path d="M9 28Q16 19 23 28L21 33H11Z" fill="url(#gold-g)" />
      <rect x="7" y="33" width="18" height="4" rx="2" fill="url(#gold-g)" />
      <rect x="13.5" y="37" width="5" height="7" fill="url(#gold-g)" />
    </svg>
  );
}

/** Section 2 — six moods in golden gopuram windows. */
export function SixMoods() {
  return (
    <section id="moods" aria-labelledby="h-moods" className="section bg-white">
      <Defs />
      <div className="wrap">
        <Reveal className="mb-7 sm:mb-16">
          <p className="eyebrow text-center">The GALLERY HOUSE OF SAREE Archive</p>
          <h2 id="h-moods" className="mx-auto max-w-[18ch] text-center text-[2.4rem] font-semibold leading-[1.02] text-maroon-d sm:text-6xl lg:text-7xl">
            Six Moods. <span className="text-gradient">Timeless Drapes</span>
          </h2>
          <p className="mt-4 text-right font-serif text-lg italic text-muted sm:text-2xl">Woven by hand, worn for a lifetime.</p>
        </Reveal>
        <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-6 p-0 sm:gap-x-8 lg:grid-cols-3">
          {MOODS.map((m, i) => (
            <li key={m.id}>
              <Reveal delay={(i % 3) * 0.08}>
                <Link to={`/shop?mood=${m.id}`} className="group block" aria-label={`${m.name} — view the mood`}>
                  <div className="relative mx-auto w-[92%] pt-8 transition duration-500 ease-out group-hover:-translate-y-2.5 group-hover:[filter:drop-shadow(0_18px_26px_rgba(184,146,79,.5))]">
                    <Finial />
                    <div className="relative aspect-[3/4.1]">
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
                        <path d={ARCH} fill="url(#gold-g)" />
                      </svg>
                      <div className="absolute inset-[3%] overflow-hidden bg-cream" style={{ clipPath: 'url(#gopuram)' }}>
                        <ImageReveal delay={(i % 3) * 0.1}>
                          <div className="h-full w-full transition duration-[900ms] group-hover:scale-105">
                            <Photo name={`mood-${m.id}`} alt={`${m.name} — saree photograph`}
                              fallback={<Artwork item={PRODUCT_BY_ID[m.productId]} view="drape" tone={m.tone} />} />
                          </div>
                        </ImageReveal>
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-center text-[.66rem] font-medium uppercase tracking-[.2em] sm:mt-5 sm:tracking-[.3em] text-maroon-d sm:text-[.8rem]">{m.name}</p>
                  <p className="mt-1 hidden text-center text-sm text-muted sm:block">{m.note}</p>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
