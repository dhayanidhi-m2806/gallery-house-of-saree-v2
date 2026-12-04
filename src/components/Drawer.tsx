import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

const ease = [0.2, 0.7, 0.2, 1] as const;

function useBodyLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    document.body.classList.add('lock');
    return () => document.body.classList.remove('lock');
  }, [active]);
}

function useEscape(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [active, onClose]);
}

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  label: string;
  side?: 'left' | 'right';
  children: ReactNode;
}

export function Drawer({ open, onClose, label, side = 'right', children }: DrawerProps) {
  const ref = useRef<HTMLElement>(null);
  useBodyLock(open);
  useEscape(open, onClose);
  useEffect(() => { if (open) ref.current?.focus(); }, [open]);
  const from = side === 'right' ? '100%' : '-100%';
  return (
    <AnimatePresence>
      {open ? (
        <motion.div key="scrim" className="fixed inset-0 z-[110] bg-maroon-d/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden />
      ) : null}
      {open ? (
        <motion.aside
          key="panel"
          ref={ref}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className={`fixed bottom-0 top-0 z-[120] flex w-[min(100vw,440px)] flex-col bg-ivory outline-none ${side === 'right' ? 'right-0' : 'left-0'}`}
          initial={{ x: from }}
          animate={{ x: 0 }}
          exit={{ x: from }}
          transition={{ duration: 0.45, ease }}
        >
          {children}
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}

export function PanelHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <header className="flex items-center justify-between border-b border-ink/15 px-6 py-5">
      <h2 className="text-3xl text-maroon-d">{title}</h2>
      <button type="button" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`} className="grid h-11 w-11 place-items-center rounded-full hover:bg-cream">
        <X size={22} strokeWidth={1.5} />
      </button>
    </header>
  );
}

interface OverlayProps { open: boolean; onClose: () => void; label: string; children: ReactNode; className?: string }

/** Centered modal / full-screen layer with scrim, Escape-to-close and body scroll lock. */
export function Overlay({ open, onClose, label, children, className = '' }: OverlayProps) {
  useBodyLock(open);
  useEscape(open, onClose);
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="overlay"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          className={`fixed inset-0 z-[150] ${className}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
