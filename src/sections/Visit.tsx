import { Clock, MapPin, Phone } from 'lucide-react';
import { DIRECTIONS, MAP_EMBED, STORE } from '../data/store';
import { Reveal } from '../components/Reveal';

export function Visit() {
  const ic = 'grid h-10 w-10 place-items-center rounded-full bg-cream text-maroon';
  const h3 = 'mb-1 font-sans text-[.72rem] font-medium uppercase tracking-[.2em] text-gold';
  return (
    <section id="visit" aria-labelledby="h-visit" className="section bg-cream">
      <div className="wrap grid items-stretch gap-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
        <Reveal className="flex flex-col gap-5 rounded-[22px] bg-ivory p-5 sm:gap-6 sm:p-11">
          <div>
            <p className="eyebrow">Find us</p>
            <h2 id="h-visit" className="h2 !text-4xl sm:!text-5xl">Visit {STORE.fullName}</h2>
          </div>
          <div className="grid grid-cols-[40px_1fr] items-start gap-3.5">
            <span className={ic}><MapPin size={20} /></span>
            <div><h3 className={h3}>Address</h3><p className="m-0 text-[1.08rem]">{STORE.addressLines.map((l, i) => <span key={l}>{i > 0 && <br />}{l}</span>)}</p></div>
          </div>
          <div className="grid grid-cols-[40px_1fr] items-start gap-3.5">
            <span className={ic}><Phone size={20} /></span>
            <div><h3 className={h3}>Phone</h3><a href={`tel:${STORE.phoneTel}`} className="border-b border-gold text-[1.08rem] font-medium text-maroon">{STORE.phoneDisplay}</a></div>
          </div>
          <div className="grid grid-cols-[40px_1fr] items-start gap-3.5">
            <span className={ic}><Clock size={20} /></span>
            <div>
              <h3 className={h3}>Hours</h3>
              <p className="m-0 text-[1.08rem]">{STORE.hours}</p>
              <small className="mt-1 block text-muted">Please call to confirm the full weekly schedule.</small>
            </div>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <a href={DIRECTIONS} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Get Directions</a>
            <a href={`tel:${STORE.phoneTel}`} className="btn btn-ghost">Call the Store</a>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="relative min-h-[260px] sm:min-h-[340px] overflow-hidden rounded-[22px] border-[6px] border-ivory bg-sand shadow-lift lg:min-h-[420px]">
          <iframe
            title={`Map showing ${STORE.fullName}`}
            src={MAP_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        </Reveal>
      </div>
    </section>
  );
}
