import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag } from 'lucide-react';
import { CATEGORY_BY_ID } from '../data/categories';
import { useShop } from '../context/ShopContext';
import { inr, isNew } from '../lib/format';
import type { Product } from '../types';
import { ItemImage } from './ItemImage';
import { Tilt } from './Tilt';

export function WishButton({ id, name, className = '' }: { id: string; name: string; className?: string }) {
  const { isWished, toggleWish } = useShop();
  const on = isWished(id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${on ? 'Remove from wishlist' : 'Add to wishlist'}: ${name}`}
      onClick={() => toggleWish(id)}
      className={className}
    >
      <Heart size={20} strokeWidth={1.5} className={on ? 'fill-maroon text-maroon' : ''} />
    </button>
  );
}

export function AddToCartButton({ product, className = '' }: { product: Product; className?: string }) {
  const { addToCart } = useShop();
  return (
    <button
      type="button"
      onClick={() => addToCart(product.id)}
      aria-label={`Add ${product.name} to cart`}
      className={`inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full border border-maroon px-3 py-2 text-[.7rem] font-medium uppercase tracking-[.12em] text-maroon transition duration-300 hover:bg-maroon hover:text-white sm:text-[.74rem] ${className}`}
    >
      <ShoppingBag size={15} strokeWidth={1.7} /> Add to Cart
    </button>
  );
}

export function ProductCard({ product, index = 0, children }: { product: Product; index?: number; children?: ReactNode }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: Math.min(index, 7) * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
      className="group relative flex flex-col"
    >
      <Tilt max={5}>
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-sand">
          <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`} className="absolute inset-0 z-[2]" />
          <div className="absolute inset-0 transition duration-700 group-hover:scale-105">
            <ItemImage item={product} view="front" />
          </div>
          <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:scale-105 group-hover:opacity-100 [@media(hover:none)]:hidden">
            <ItemImage item={product} view="drape" />
          </div>
          {isNew(product.added) && (
            <span className="pointer-events-none absolute left-3.5 top-3.5 z-[3] rounded-full bg-maroon px-3 py-1 text-[.66rem] uppercase tracking-[.16em] text-white">New</span>
          )}
          <WishButton
            id={product.id}
            name={product.name}
            className="absolute right-3 top-3 z-[3] grid h-[42px] w-[42px] place-items-center rounded-full bg-ivory/95 transition hover:scale-110"
          />
          <span aria-hidden className="pointer-events-none absolute inset-x-3 bottom-3 z-[3] translate-y-3 rounded-full bg-ivory/95 py-2.5 text-center text-[.72rem] font-medium uppercase tracking-[.16em] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:none)]:hidden">
            View Details
          </span>
        </div>
      </Tilt>
      <div className="flex flex-1 flex-col px-1 pt-3">
        <div className="text-[.68rem] uppercase tracking-[.2em] text-gold">{CATEGORY_BY_ID[product.category].name}</div>
        <h3 className="my-1 font-sans text-base font-medium leading-snug">
          <Link to={`/product/${product.id}`} className="hover:text-maroon">{product.name}</Link>
        </h3>
        {product.fabric && <div className="text-sm text-muted">{product.fabric}</div>}
        {product.details && <div className="text-[.82rem] text-muted">{product.details}</div>}
        <div className="mb-2.5 mt-auto flex items-baseline gap-2 pt-1 font-medium text-maroon">
          {inr(product.price)}
          {product.mrp && product.mrp > product.price && <s className="text-[.8rem] font-normal text-muted">{inr(product.mrp)}</s>}
        </div>
        <AddToCartButton product={product} />
        {children}
      </div>
    </motion.article>
  );
}

export function ProductGrid({ items, cols = 4 }: { items: Product[]; cols?: 3 | 4 }) {
  return (
    <div className={`grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 ${cols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} md:grid-cols-3`}>
      {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
    </div>
  );
}
