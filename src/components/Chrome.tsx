import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useShop } from '../context/ShopContext';

/** Cinematic curtain wipe + fade between routes. */
export function PageTransition({ children }: { children: ReactNode }) {
  const location = useLocation();
  useEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (!target) window.scrollTo({ top: 0, behavior: 'instant' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[95] bg-maroon-d"
        style={{ transformOrigin: 'top' }}
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.75, ease: [0.7, 0, 0.2, 1] } }}
        exit={{ scaleY: 1, transformOrigin: 'bottom', transition: { duration: 0.45, ease: [0.7, 0, 0.2, 1] } }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.5, delay: 0.25 } }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
      >
        {children}
      </motion.div>
    </>
  );
}

export function Loader() {
  return (
    <motion.div
      className="fixed inset-0 z-[200] grid place-items-center bg-maroon-d"
      exit={{ y: '-100%' }}
      transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }}
      role="status"
      aria-label="Loading GALLERY"
    >
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, letterSpacing: '.08em' }}
          animate={{ opacity: 1, letterSpacing: '.34em' }}
          transition={{ duration: 1.3, ease: [0.2, 0.7, 0.2, 1] }}
          className="pl-[.34em] font-serif text-5xl font-semibold text-white sm:text-6xl"
        >
          GALLERY
        </motion.div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} className="mt-2 pl-[.42em] text-[.7rem] font-medium tracking-[.42em] text-gold-l">
          HOUSE OF SAREE
        </motion.p>
        <motion.div className="mx-auto mt-7 h-px bg-gold-l" initial={{ width: 0 }} animate={{ width: 160 }} transition={{ duration: 1.3, ease: 'easeInOut' }} />
      </div>
    </motion.div>
  );
}

export function Toast() {
  const { toast } = useShop();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[210] sm:bottom-6 flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3 }}
            className="max-w-full rounded-full bg-ink px-5 py-3 text-center text-sm text-white"
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
