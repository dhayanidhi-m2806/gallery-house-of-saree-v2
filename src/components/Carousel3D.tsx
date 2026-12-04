import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type WheelEvent } from 'react';
import { motion } from 'framer-motion';

interface Props<T> {
  items: T[];
  index: number;
  onChange: (i: number) => void;
  render: (item: T, i: number, offset: number) => ReactNode;
  itemLabel: (item: T) => string;
  label: string;
  /** Card width in px for a given container width. */
  itemWidth: (containerWidth: number) => number;
  /** Card height / width. */
  aspect: number;
  /** Horizontal spacing as a multiple of card width. */
  spacing: number;
  /** Degrees of Y-rotation per step away from the centre. */
  rotate?: number;
  /** Pixels pushed back per step away from the centre. */
  depth?: number;
  scaleStep?: number;
  /** Blur in px per step. */
  blur?: number;
  fade?: number;
  /** Cards further than this many steps are hidden. */
  visible?: number;
  className?: string;
}

/** Drag / scroll / arrow-key carousel where the centre card is sharp and the others recede. */
export function Carousel3D<T>({
  items, index, onChange, render, itemLabel, label, itemWidth, aspect, spacing,
  rotate = 0, depth = 0, scaleStep = 0.1, blur = 0, fade = 0.25, visible = 2, className = '',
}: Props<T>) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(900);
  const lastWheel = useRef(0);
  const n = items.length;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth || 900);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const iw = itemWidth(width);
  const ih = iw * aspect;
  const step = (dir: number) => onChange((index + dir + n) % n);
  const offsetOf = (i: number) => {
    let d = (((i - index) % n) + n) % n;
    if (d > n / 2) d -= n;
    return d;
  };

  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 24) return;
    const now = Date.now();
    if (now - lastWheel.current < 450) return;
    lastWheel.current = now;
    step(e.deltaX > 0 ? 1 : -1);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  };

  return (
    <div
      ref={box}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKey}
      onWheel={onWheel}
      className={`relative mx-auto w-full touch-pan-y overflow-hidden outline-none ${className}`}
      style={{ perspective: 1400, height: ih + 40 }}
    >
      <motion.div
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        style={{ transformStyle: 'preserve-3d' }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.12}
        dragSnapToOrigin
        onDragEnd={(_, info) => {
          if (info.offset.x < -50 || info.velocity.x < -450) step(1);
          else if (info.offset.x > 50 || info.velocity.x > 450) step(-1);
        }}
      >
        {items.map((item, i) => {
          const d = offsetOf(i);
          const ad = Math.abs(d);
          const hidden = ad > visible;
          return (
            <motion.div
              key={i}
              aria-hidden={d !== 0}
              initial={false}
              animate={{
                x: d * iw * spacing,
                z: -ad * depth,
                rotateY: -d * rotate,
                scale: 1 - ad * scaleStep,
                opacity: hidden ? 0 : 1 - ad * fade,
                filter: `blur(${ad * blur}px)`,
              }}
              transition={{ type: 'spring', stiffness: 140, damping: 20 }}
              style={{ position: 'absolute', top: 20, left: '50%', width: iw, height: ih, marginLeft: -iw / 2, zIndex: 10 - ad, pointerEvents: hidden ? 'none' : 'auto' }}
            >
              <div className={d !== 0 ? 'pointer-events-none h-full' : 'h-full'}>{render(item, i, d)}</div>
              {d !== 0 && !hidden && (
                <button type="button" onClick={() => onChange(i)} aria-label={`Show ${itemLabel(item)}`} className="absolute inset-0 z-10 cursor-pointer" />
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
