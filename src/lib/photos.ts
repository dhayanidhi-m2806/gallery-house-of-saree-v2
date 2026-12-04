/**
 * Real photography slots. Any image dropped into src/assets/photos (or video into
 * src/assets/videos) is picked up automatically by file name — no code changes.
 * Names are listed in PHOTO_GUIDE.md. Missing files fall back to the vector artwork.
 */
import { getContent, uploaded } from './content';

const images = import.meta.glob('../assets/photos/**/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const videos = import.meta.glob('../assets/videos/**/*.{mp4,webm}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const stem = (path: string) => (path.split('/').pop() ?? '').replace(/\.[^.]+$/, '').toLowerCase();
const index = (mods: Record<string, string>) =>
  Object.fromEntries(Object.entries(mods).map(([p, url]) => [stem(p), url])) as Record<string, string>;

const IMG = index(images);
const VID = index(videos);

/** A photo slot: an image uploaded in the admin panel wins, then a file in src/assets/photos. */
const isVideoUrl = (u: string) => /\.(mp4|webm)$/i.test(u);
export const photo = (name: string): string | undefined => {
  const u = uploaded(name);
  return u && !isVideoUrl(u) ? u : IMG[name.toLowerCase()];
};
export const video = (name: string): string | undefined => {
  const u = uploaded(name);
  return u && isVideoUrl(u) ? u : VID[name.toLowerCase()];
};
/** True once any product photograph (`<id>-front`) exists, from files or the admin panel. */
export const hasProductPhotos = (): boolean =>
  Object.keys(IMG).some((k) => k.endsWith('-front')) || Object.keys(getContent().images).some((k) => k.endsWith('-front'));
