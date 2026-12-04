import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ZoomIn } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { CATEGORY_BY_ID } from '../data/categories';
import { PRODUCTS, PRODUCT_BY_ID } from '../data/products';
import { SAMPLE_DATA, STORE } from '../data/store';
import { inr } from '../lib/format';
import type { View } from '../types';
import { ItemImage } from '../components/ItemImage';
import { WishButton, ProductGrid } from '../components/ProductCard';
import { QuantityStepper } from '../components/QuantityStepper';
import { Reveal } from '../components/Reveal';

const VIEWS: { id: View; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'drape', label: 'Draped' },
  { id: 'detail', label: 'Border detail' },
];

export default function ProductPage() {
  const { id = '' } = useParams<{ id: string }>();
  const product = PRODUCT_BY_ID[id];
  const { addToCart, setPanel } = useShop();
  const [view, setView] = useState<View>('front');
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');

  useEffect(() => { setView('front'); setQty(1); setZoom(false); }, [id]);
  useEffect(() => {
    document.title = product ? `${product.name} — ${STORE.fullName}` : `Saree not found — ${STORE.fullName}`;
  }, [product]);

  if (!product) {
    return (
      <div className="px-5 pb-24 pt-40 text-center">
        <h1 className="mb-3.5 text-5xl text-maroon-d">Saree not found</h1>
        <p className="mb-6 text-muted">It may have been removed from the collection.</p>
        <Link to="/shop" className="btn btn-primary">Back to the collection</Link>
      </div>
    );
  }

  const cat = CATEGORY_BY_ID[product.category];
  const fletting = product.section === 'fletting';
  const related = [
    ...PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id),
    ...PRODUCTS.filter((p) => p.category !== product.category && p.id !== product.id),
  ].slice(0, 4);

  const specs: [string, string][] = [
    ['Category', fletting ? 'Saree Fletting' : cat.name],
    ...(product.details ? ([['Details', product.details]] as [string, string][]) : []),
    ...(product.fabric ? ([['Fabric', product.fabric]] as [string, string][]) : []),
    ['Colour', product.colorText],
    ...(product.blouseInfo ? ([['Blouse', product.blouseInfo]] as [string, string][]) : []),
    ...(product.care ? ([['Care', product.care]] as [string, string][]) : []),
    ...(product.delivery ? ([['Delivery', product.delivery]] as [string, string][]) : []),
  ];

  return (
    <section className="pb-20 pt-28 sm:pb-24 sm:pt-32">
      <div className="wrap">
        <Link to={fletting ? '/fletting' : `/shop?category=${product.category}`} className="mb-6 inline-flex items-center gap-2 text-[.8rem] uppercase tracking-[.14em] text-maroon">
          <ArrowLeft size={18} /> Back to {fletting ? 'Saree Fletting' : cat.name}
        </Link>
        <div className="grid items-start gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-[72px]">
          <div className="grid gap-3.5 lg:sticky lg:top-[100px] lg:grid-cols-[84px_1fr]">
            <div role="group" aria-label="Product images" className="order-2 flex gap-2.5 lg:order-1 lg:flex-col">
              {VIEWS.map((v) => (
                <button key={v.id} type="button" aria-label={`${v.label} view`} aria-current={view === v.id} onClick={() => { setView(v.id); setZoom(false); }}
                  className={`aspect-[3/4] w-[72px] overflow-hidden rounded-[10px] border-2 bg-sand lg:w-full ${view === v.id ? 'border-maroon' : 'border-transparent'}`}>
                  <ItemImage item={product} view={v.id} alt="" />
                </button>
              ))}
            </div>
            <div
              className={`relative order-1 aspect-[3/4] overflow-hidden rounded-[20px] bg-sand lg:order-2 ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
              onClick={() => setZoom((z) => !z)}
              onPointerMove={(e) => {
                if (!zoom) return;
                const r = e.currentTarget.getBoundingClientRect();
                setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={view} className="h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  <motion.div className="h-full w-full" animate={{ scale: zoom ? 1.8 : 1 }} style={{ transformOrigin: origin }} transition={{ duration: 0.35 }}>
                    <ItemImage item={product} view={view} priority />
                  </motion.div>
                </motion.div>
              </AnimatePresence>
              <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-3 py-1.5 text-[.7rem] uppercase tracking-[.1em]">
                <ZoomIn size={14} /> {zoom ? 'Tap to reset' : 'Tap to zoom'}
              </span>
            </div>
          </div>

          <Reveal y={20}>
            <p className="eyebrow">{fletting ? 'Saree Fletting' : cat.name}</p>
            <h1 className="mb-3 mt-1 text-4xl text-maroon-d sm:text-5xl">{product.name}</h1>
            <div className="flex items-baseline gap-3 font-serif text-[1.7rem] font-semibold text-maroon">
              {inr(product.price)}
              {product.mrp && product.mrp > product.price && <s className="text-base font-normal text-muted">{inr(product.mrp)}</s>}
            </div>
            <p className="mb-6 mt-4 max-w-[52ch] text-muted">
              {product.description ?? `${product.name} — ${product.colorText.charAt(0).toLowerCase()}${product.colorText.slice(1)}.`}
            </p>
            <dl className="m-0 mb-6 border-t border-ink/15">
              {specs.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[100px_1fr] gap-3 border-b border-ink/15 py-3 sm:grid-cols-[130px_1fr]">
                  <dt className="text-[.8rem] uppercase tracking-[.12em] text-muted">{k}</dt>
                  <dd className="m-0">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mb-5 flex items-center gap-2" aria-label="Colours in this saree">
              {[product.palette.body, product.palette.border, product.palette.zari].map((c, i) => (
                <span key={i} className="h-7 w-7 rounded-full border-2 border-ivory shadow-[0_0_0_1px_rgba(36,26,28,.14)]" style={{ background: c }} />
              ))}
            </div>
            <div className="flex flex-wrap items-stretch gap-3">
              <QuantityStepper value={qty} onChange={setQty} label="Quantity" />
              <button type="button" className="btn btn-primary min-w-[180px] flex-1" onClick={() => { addToCart(product.id, qty); setPanel('cart'); }}>Add to Bag</button>
              <WishButton id={product.id} name={product.name} className="grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full border border-ink/15 transition hover:border-maroon" />
            </div>
            {SAMPLE_DATA && (
              <p className="mt-5 rounded-xl bg-cream px-4 py-3.5 text-sm text-muted">
                This saree is a sample listing. Please call <a className="text-maroon underline" href={`tel:${STORE.phoneTel}`}>{STORE.phoneDisplay}</a> to ask about availability in the store.
              </p>
            )}
          </Reveal>
        </div>

        <div className="pt-16 sm:pt-20">
          <h2 className="mb-6 text-4xl text-maroon-d">You may also like</h2>
          <ProductGrid items={related} />
        </div>
      </div>
    </section>
  );
}
