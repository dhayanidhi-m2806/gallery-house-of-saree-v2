import { useMemo, type ReactNode } from 'react';
import { PRODUCT_BY_ID } from '../data/products';
import { renderArt } from '../lib/artwork';
import { photo } from '../lib/photos';
import { isAccessory, isBundle, type Accessory, type Item, type Product, type View } from '../types';

type Fit = 'cover' | 'contain';

interface ArtworkProps {
  item: Product | Accessory;
  view?: View;
  tone?: string;
  className?: string;
  fit?: Fit;
}

export function Artwork({ item, view = 'front', tone, className = '', fit = 'cover' }: ArtworkProps) {
  const html = useMemo(() => {
    const svg = renderArt(item, view, tone);
    return fit === 'contain' ? svg.replace('preserveAspectRatio="xMidYMid slice"', 'preserveAspectRatio="xMidYMax meet"') : svg;
  }, [item, view, tone, fit]);
  return <div className={`art ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

interface ItemImageProps {
  item: Item;
  view?: View;
  tone?: string;
  className?: string;
  priority?: boolean;
  alt?: string;
  fit?: Fit;
}

/**
 * Shows the real photograph when one exists in src/assets/photos
 * (`<id>-front|back|drape|detail`), otherwise the vector artwork.
 */
export function ItemImage({ item, view = 'front', tone, className = '', priority = false, alt, fit = 'cover' }: ItemImageProps) {
  if (isBundle(item)) {
    return <ItemImage item={PRODUCT_BY_ID[item.sareeId]} view="drape" tone={tone} className={className} priority={priority} alt={alt ?? item.name} fit={fit} />;
  }
  const label = alt ?? (isAccessory(item) ? item.name : `${item.name} — ${view === 'hung' ? 'front' : view} view`);
  const photoView = view === 'hung' ? 'front' : view;
  const src = isAccessory(item) ? photo(item.id) : photo(`${item.id}-${photoView}`) ?? photo(`${item.id}-front`);
  if (src) {
    return (
      <img
        src={src}
        alt={label}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`h-full w-full ${fit === 'contain' ? 'object-contain object-bottom' : 'object-cover'} ${className}`}
      />
    );
  }
  return (
    <div role="img" aria-label={label} className="h-full w-full">
      <Artwork item={item} view={view} tone={tone} className={className} fit={fit} />
    </div>
  );
}

interface PhotoProps {
  name: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
  priority?: boolean;
}

/** A named photo slot (hero-1, mood-wedding, look-l1 …) with a fallback when no file exists. */
export function Photo({ name, alt, fallback, className = '', priority = false }: PhotoProps) {
  const src = photo(name);
  if (!src) return <div role="img" aria-label={alt} className="h-full w-full">{fallback}</div>;
  const fitClass = /\bobject-(contain|cover)\b/.test(className) ? '' : 'object-cover';
  return (
    <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" className={`h-full w-full ${fitClass} ${className}`} />
  );
}
