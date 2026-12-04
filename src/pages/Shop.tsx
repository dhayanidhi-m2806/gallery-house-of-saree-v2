import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORY_BY_ID } from '../data/categories';
import { MOODS } from '../data/moods';
import { STORE } from '../data/store';
import { filterProducts, isSortKey } from '../lib/catalog';
import type { SortKey } from '../types';
import { FilterBar } from '../components/FilterBar';
import { ProductGrid } from '../components/ProductCard';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const rawCat = params.get('category') ?? '';
  const category = CATEGORY_BY_ID[rawCat] ? rawCat : 'all';
  const sortParam = params.get('sort');
  const sort: SortKey = isSortKey(sortParam) ? sortParam : 'featured';
  const q = params.get('q') ?? '';
  const mood = MOODS.find((m) => m.id === params.get('mood'));

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => {
      if (!v || v === 'all' || (k === 'sort' && v === 'featured')) next.delete(k);
      else next.set(k, v);
    });
    setParams(next, { replace: true });
  };

  const items = filterProducts(category, sort, q, mood?.id ?? '');
  const title = mood ? mood.name : category === 'all' ? 'The Collection' : CATEGORY_BY_ID[category].name;
  useEffect(() => { document.title = `${title} — ${STORE.fullName}`; }, [title]);

  return (
    <>
      <section className="pb-10 pt-28 text-center sm:pb-14 sm:pt-36">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="mb-4 text-xs uppercase tracking-[.12em] text-muted">
            <Link to="/" className="hover:text-maroon">Home</Link> / <span>{title}</span>
          </nav>
          <h1 className="text-5xl text-maroon-d sm:text-7xl">{title}</h1>
        </div>
      </section>
      <div className="sticky top-[76px] z-40 border-y border-ink/15 bg-white/95 py-3.5 backdrop-blur sm:top-[88px]">
        <div className="wrap">
          <FilterBar category={category} sort={sort} onCategory={(c) => update({ category: c })} onSort={(s) => update({ sort: s })} />
        </div>
      </div>
      <section className="wrap pb-20 pt-6 sm:pb-28">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-[.9rem] text-muted">
          <span aria-live="polite">{items.length} {items.length === 1 ? 'saree' : 'sarees'}</span>
          {mood && (
            <span className="inline-flex items-center gap-2 rounded-full bg-cream py-1.5 pl-3.5 pr-2 text-ink">
              Mood: {mood.name}
              <button type="button" onClick={() => update({ mood: '' })} aria-label="Clear mood" className="grid h-6 w-6 place-items-center rounded-full bg-sand leading-none">×</button>
            </span>
          )}
          {q && (
            <span className="inline-flex items-center gap-2 rounded-full bg-cream py-1.5 pl-3.5 pr-2 text-ink">
              Search: “{q}”
              <button type="button" onClick={() => update({ q: '' })} aria-label="Clear search" className="grid h-6 w-6 place-items-center rounded-full bg-sand leading-none">×</button>
            </span>
          )}
        </div>
        {items.length > 0 ? (
          <ProductGrid items={items} />
        ) : (
          <div className="px-5 py-16 text-center">
            <h3 className="mb-2.5 text-4xl text-maroon-d">No sarees match</h3>
            <p className="mb-6 text-muted">Try a different category or search term.</p>
            <button type="button" className="btn btn-primary" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
          </div>
        )}
      </section>
    </>
  );
}
