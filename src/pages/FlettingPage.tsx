import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FLETTING } from '../data/products';
import { STORE } from '../data/store';
import { ProductGrid } from '../components/ProductCard';

export default function FlettingPage() {
  useEffect(() => { document.title = `Saree Fletting — ${STORE.fullName}`; }, []);
  return (
    <>
      <section className="pb-8 pt-28 text-center sm:pb-14 sm:pt-36">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="mb-4 text-xs uppercase tracking-[.12em] text-muted">
            <Link to="/" className="hover:text-maroon">Home</Link> / <span>Saree Fletting</span>
          </nav>
          <h1 className="text-5xl text-maroon-d sm:text-7xl">Saree Fletting</h1>
        </div>
      </section>
      <section className="wrap pb-16 sm:pb-28">
        <p className="mb-6 text-[.9rem] text-muted" aria-live="polite">{FLETTING.length} {FLETTING.length === 1 ? 'saree' : 'sarees'}</p>
        {FLETTING.length ? <ProductGrid items={FLETTING} /> : (
          <div className="px-5 py-16 text-center">
            <h3 className="mb-2.5 text-4xl text-maroon-d">Coming soon</h3>
            <p className="mb-6 text-muted">New sarees will appear here shortly.</p>
            <Link to="/shop" className="btn btn-primary">Browse the collection</Link>
          </div>
        )}
      </section>
    </>
  );
}
