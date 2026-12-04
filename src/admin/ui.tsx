import { useRef, useState, type ReactNode } from 'react';
import { ImagePlus, RefreshCw, Trash2 } from 'lucide-react';
import { photo, video } from '../lib/photos';
import type { Slot } from './schema';
import { useAdmin } from './state';

export const field = 'w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-[.95rem] outline-none transition focus:border-maroon focus:ring-2 focus:ring-maroon/15';
export const btn = 'inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full px-5 py-2 text-[.78rem] font-medium uppercase tracking-[.12em] transition disabled:opacity-50';
export const btnPrimary = `${btn} bg-maroon text-white hover:bg-maroon-d`;
export const btnGhost = `${btn} border border-ink/20 hover:border-maroon hover:text-maroon`;
export const btnDanger = `${btn} border border-red-300 text-red-700 hover:bg-red-50`;

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-ink/10 bg-white p-5 shadow-[0_1px_0_rgba(36,26,28,.04)] ${className}`}>{children}</div>;
}
export function PageTitle({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-serif text-3xl text-maroon-d sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {actions}
    </div>
  );
}
export function Label({ text, children, hint }: { text: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[.72rem] font-medium uppercase tracking-[.14em] text-muted">{text}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

const ASPECT = { portrait: 'aspect-[3/4]', wide: 'aspect-video', tall: 'aspect-[9/16] max-h-[300px] mx-auto' } as const;

/** One replaceable image or video: shows the current file, upload / replace / remove. */
export function SlotCard({ slot, fallback }: { slot: Slot; fallback?: ReactNode }) {
  const { draft, upload, setImage } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const custom = draft.images[slot.key];
  const shown = slot.kind === 'video' ? video(slot.key) : photo(slot.key);
  const accept = slot.kind === 'video' ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp,image/avif';

  const pick = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    await upload(slot.key, f);
    setBusy(false);
    if (input.current) input.current.value = '';
  };

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-ink/10 bg-cream/40 p-2.5">
      <div className={`relative w-full overflow-hidden rounded-lg bg-sand ${ASPECT[slot.aspect]}`}>
        {shown ? (
          slot.kind === 'video'
            ? <video src={shown} controls muted playsInline preload="metadata" className="h-full w-full object-cover" />
            : <img src={shown} alt={slot.label} loading="lazy" className="h-full w-full object-cover" />
        ) : fallback ? <div className="h-full w-full">{fallback}</div> : (
          <div className="grid h-full w-full place-items-center p-3 text-center text-xs text-muted">Default artwork in use</div>
        )}
        {busy && <div className="absolute inset-0 grid place-items-center bg-white/70 text-sm text-maroon">Uploading…</div>}
        {custom && <span className="absolute left-2 top-2 rounded-full bg-maroon px-2 py-0.5 text-[.62rem] uppercase tracking-wider text-white">Custom</span>}
      </div>
      <div className="min-h-[2.4em] text-[.82rem] font-medium leading-snug">{slot.label}</div>
      <input ref={input} type="file" accept={accept} className="sr-only" aria-label={`Upload ${slot.label}`} onChange={(e) => void pick(e.target.files?.[0])} />
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className={`${btnGhost} flex-1 !min-h-[36px] !px-3 !text-[.7rem]`}>
          {custom ? <RefreshCw size={14} /> : <ImagePlus size={14} />} {custom ? 'Replace' : 'Upload'}
        </button>
        {custom && (
          <button type="button" aria-label={`Remove ${slot.label}`} title="Remove (go back to the default)" onClick={() => setImage(slot.key, null)} className={`${btnDanger} !min-h-[36px] !px-3`}>
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
