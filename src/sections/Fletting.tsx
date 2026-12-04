import { Link } from 'react-router-dom';
import { FLETTING } from '../data/products';
import { ProductGrid } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';

/** Saree Fletting — a showcase of sarees managed in Admin → Saree Fletting. Hidden while empty. */
export function Fletting() {
  if (!FLETTING.length) return null;
  const shown = FLETTING.slice(0, 4);
  return (
    <section id="fletting" aria-labelledby="h-fletting" className="section bg-cream/60">
      <div className="wrap">
        <Reveal y={20}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-12">
            <div>
              <p className="eyebrow">New in the house</p>
              <h2 id="h-fletting" className="h2">Saree Fletting</h2>
              <div className="ornament !justify-start"><i /></div>
            </div>
            {FLETTING.length > shown.length && <Link to="/fletting" className="btn btn-ghost !min-h-[44px]">View all {FLETTING.length}</Link>}
          </div>
        </Reveal>
        <ProductGrid items={shown} />
      </div>
    </section>
  );
}
