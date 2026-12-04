import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function useRail<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.7), behavior: 'smooth' });
  };
  return { ref, scroll };
}

export function RailControls({ onScroll, light = false }: { onScroll: (d: 1 | -1) => void; light?: boolean }) {
  const cls = light ? 'round !bg-white/15 !text-white hover:!bg-gold' : 'round border border-ink/10';
  return (
    <div className="flex justify-center gap-3">
      <button type="button" className={cls} aria-label="Scroll left" onClick={() => onScroll(-1)}><ChevronLeft size={22} /></button>
      <button type="button" className={cls} aria-label="Scroll right" onClick={() => onScroll(1)}><ChevronRight size={22} /></button>
    </div>
  );
}
