import { CATEGORIES } from '../data/categories';
import { SORT_OPTIONS } from '../lib/catalog';
import type { SortKey } from '../types';

interface Props {
  category: string;
  sort: SortKey;
  onCategory: (c: string) => void;
  onSort: (s: SortKey) => void;
  sortOptions?: typeof SORT_OPTIONS;
  className?: string;
}

/** Category chips + sort select, shared by the home-page rack and the full shop. */
export function FilterBar({ category, sort, onCategory, onSort, sortOptions = SORT_OPTIONS, className = '' }: Props) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3.5 ${className}`}>
      <div role="group" aria-label="Filter by category" className="scroll-x min-w-0 flex-1 gap-2 p-0.5">
        <button type="button" className="chip" aria-pressed={category === 'all'} onClick={() => onCategory('all')}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c.id} type="button" className="chip" aria-pressed={category === c.id} onClick={() => onCategory(c.id)}>{c.name}</button>
        ))}
      </div>
      <label className="flex items-center gap-2.5 text-[.82rem]">
        <span className="hidden sm:inline">Sort by</span>
        <select
          value={sort}
          onChange={(e) => onSort(e.target.value as SortKey)}
          aria-label="Sort sarees"
          className="min-h-[40px] rounded-full border border-ink/15 bg-white px-4 py-2"
        >
          {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
    </div>
  );
}
