import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

const ease = [0.2, 0.7, 0.2, 1] as const;

/** Fades and lifts content into view once as it scrolls on screen. */
export function Reveal({ children, delay = 0, y = 28, className = '' }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-70px' }}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Unveils an image with a curtain-style clip-path wipe plus a gentle settle-in zoom. */
export function ImageReveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={`h-full w-full ${className}`}
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 1.1, delay, ease: [0.7, 0, 0.2, 1] }}
    >
      <motion.div
        className="h-full w-full"
        initial={{ scale: 1.18 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 1.5, delay, ease }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function SectionHead({ eyebrow, title, lede, id, light = false }: { eyebrow: string; title: string; lede?: string; id: string; light?: boolean }) {
  return (
    <Reveal className="mb-10 text-center sm:mb-14">
      <p className={`eyebrow ${light ? '!text-gold-l' : ''}`}>{eyebrow}</p>
      <h2 id={id} className={`h2 ${light ? '!text-white' : ''}`}>{title}</h2>
      {lede && <p className={`lede mx-auto ${light ? '!text-[#d6c3b0]' : ''}`}>{lede}</p>}
      <div className="ornament"><i /></div>
    </Reveal>
  );
}
