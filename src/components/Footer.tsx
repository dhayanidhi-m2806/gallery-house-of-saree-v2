import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';
import { DIRECTIONS, STORE } from '../data/store';
import { useSectionNav } from '../hooks/useSectionNav';
import { getSettings } from '../lib/content';
import { whatsappUrl } from '../lib/whatsapp';
import { InstagramIcon, WhatsAppIcon } from './BrandIcons';

export function Footer() {
  const goTo = useSectionNav();
  const h4 = 'mb-4 mt-1 font-sans text-xs font-medium uppercase tracking-[.22em] text-gold-l';
  const a = 'hover:text-white hover:underline hover:underline-offset-4';
  return (
    <footer className="bg-maroon-d pb-7 pt-12 text-[#e8d9c2] sm:pt-16">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-9 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 sm:col-span-1">
            <div className="flex flex-col items-start leading-none">
              <b className="font-serif text-[2rem] font-semibold tracking-[.34em] text-white">GALLERY</b>
              <small className="mt-1.5 text-[.56rem] font-medium tracking-[.42em] text-gold">HOUSE OF SAREE</small>
            </div>
            <p className="mt-4 max-w-[34ch] text-[.92rem] text-[#cdb9a0]">{STORE.business} in Hope College, Coimbatore.</p>
            <div className="mt-5 flex items-center gap-3" aria-label="Social links">
              {getSettings().instagramUrl && (
                <a href={getSettings().instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="GALLERY on Instagram"
                  className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 text-gold-l transition duration-300 hover:-translate-y-0.5 hover:border-gold-l hover:bg-gold hover:text-white">
                  <InstagramIcon size={21} />
                </a>
              )}
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label="Chat with GALLERY on WhatsApp"
                className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 text-gold-l transition duration-300 hover:-translate-y-0.5 hover:border-gold-l hover:bg-gold hover:text-white">
                <WhatsAppIcon size={21} />
              </a>
            </div>
          </div>
          <div>
            <h4 className={h4}>Shop</h4>
            <ul className="m-0 grid list-none gap-2.5 p-0 text-[.94rem]">
              {CATEGORIES.map((c) => <li key={c.id}><Link className={a} to={`/shop?category=${c.id}`}>{c.name}</Link></li>)}
            </ul>
          </div>
          <div>
            <h4 className={h4}>Explore</h4>
            <ul className="m-0 grid list-none gap-2.5 p-0 text-[.94rem]">
              <li><Link className={a} to="/">Home</Link></li>
              <li><Link className={a} to="/shop">All Sarees</Link></li>
              <li><Link className={a} to="/shop?sort=newest">New Arrivals</Link></li>
              <li><Link className={a} to="/fletting">Saree Fletting</Link></li>
              <li><button type="button" className={a} onClick={() => goTo('about')}>About</button></li>
              <li><button type="button" className={a} onClick={() => goTo('visit')}>Contact</button></li>
            </ul>
            {STORE.social.length > 0 && (
              <>
                <h4 className={`${h4} mt-6`}>Follow</h4>
                <ul className="m-0 grid list-none gap-2.5 p-0 text-[.94rem]">
                  {STORE.social.map((s) => <li key={s.label}><a className={a} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
                </ul>
              </>
            )}
          </div>
          <div className="col-span-2 sm:col-span-1">
            <h4 className={h4}>Visit</h4>
            <ul className="m-0 grid list-none gap-2.5 p-0 text-[.94rem]">
              <li>{STORE.addressLines.map((l, i) => <span key={l}>{i > 0 && <br />}{l}</span>)}</li>
              <li><a className={a} href={`tel:${STORE.phoneTel}`}>{STORE.phoneDisplay}</a></li>
              <li>{STORE.hours}</li>
              <li><a className={a} href={DIRECTIONS} target="_blank" rel="noopener noreferrer">Get directions</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-9 flex flex-wrap sm:mt-11 justify-between gap-3 border-t border-white/15 pt-5 text-[.8rem] text-[#b9a58f]">
          <span>© {new Date().getFullYear()} {STORE.fullName}. All rights reserved.</span>
          <span>{STORE.credit}</span>
        </div>
      </div>
    </footer>
  );
}
