import { useLocation } from 'react-router-dom';
import { WhatsAppIcon } from './BrandIcons';
import { whatsappUrl } from '../lib/whatsapp';

/**
 * Fixed WhatsApp button on every page. Sits at the bottom-right below the drawers and overlays
 * (z-index 80 < 110), so it never covers the bag or an open dialog; the bag itself lives in the
 * top navigation, not at the bottom of the screen.
 */
export function WhatsAppFloat() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;
  return (
    <a
      href={whatsappUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[80] flex h-12 items-center gap-2 rounded-full bg-[#25d366] pl-3 pr-3 text-white shadow-[0_10px_24px_-8px_rgba(0,0,0,.45)] outline-offset-4 transition duration-300 hover:-translate-y-1 hover:bg-[#1ebe5b] hover:shadow-[0_16px_30px_-10px_rgba(0,0,0,.5)] sm:bottom-6 sm:right-6 sm:h-14 sm:pl-3.5 sm:pr-3.5"
    >
      <WhatsAppIcon size={26} className="shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-[.78rem] font-medium uppercase tracking-[.12em] opacity-0 transition-all duration-300 group-hover:max-w-[8rem] group-hover:opacity-100 group-focus-visible:max-w-[8rem] group-focus-visible:opacity-100">
        Chat with us
      </span>
    </a>
  );
}
