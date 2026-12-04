import { useEffect, useRef } from 'react';
import { motion, type TargetAndTransition } from 'framer-motion';
import { PRODUCT_BY_ID } from '../data/products';
import { photo, video } from '../lib/photos';
import type { Reel } from '../types';
import { ItemImage } from './ItemImage';

const REST: TargetAndTransition = { rotate: 0, x: 0, scale: 1.05, rotateY: 0, filter: 'brightness(1) saturate(1)' };
const MOTION: Record<Reel['motion'], { to: TargetAndTransition; duration: number }> = {
  sway: { to: { ...REST, rotate: [-2.4, 2.4], scale: 1.1 }, duration: 3.6 },
  pan: { to: { ...REST, scale: 1.5, x: ['-9%', '9%'] }, duration: 5 },
  tilt: { to: { ...REST, rotateY: [-9, 9], scale: 1.1 }, duration: 4 },
  zoom: { to: { ...REST, scale: [1.02, 1.4] }, duration: 5 },
  shimmer: { to: { ...REST, filter: ['brightness(1) saturate(1)', 'brightness(1.28) saturate(1.2)'] }, duration: 2.4 },
};

interface Props {
  reel: Reel;
  index: number;
  playing: boolean;
  /** Play with sound (full-screen viewer). Only affects real video files. */
  sound?: boolean;
  controls?: boolean;
}

/** A reel's picture: real video when src/assets/videos/reel-N.mp4 exists, else an animated saree preview. */
export function ReelScene({ reel, index, playing, sound = false, controls = false }: Props) {
  const src = video(`reel-${index + 1}`);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = !sound;
    if (playing) v.play().catch(() => undefined);
    else v.pause();
  }, [playing, sound]);

  if (src) {
    return <video ref={ref} src={src} poster={photo(`reel-${index + 1}-poster`) ?? photo(`reel-${index + 1}`)} loop muted={!sound} playsInline preload="metadata" controls={controls} className="h-full w-full object-cover" />;
  }
  const m = MOTION[reel.motion];
  return (
    <motion.div
      className="h-full w-full"
      style={{ transformOrigin: '50% 70%', transformPerspective: 600 }}
      animate={playing ? m.to : REST}
      transition={playing ? { duration: m.duration, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' } : { duration: 0.5 }}
    >
      <ItemImage item={PRODUCT_BY_ID[reel.productId]} view={reel.view} />
    </motion.div>
  );
}

export const hasReelVideo = (index: number) => !!video(`reel-${index + 1}`);
