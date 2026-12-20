import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bot, Search, SlidersHorizontal, X } from 'lucide-react';
import { CUISINES, MEALS } from '../lib/catalogue';
import {
  EMPTY_FILTERS,
  PRICE_OPTIONS,
  SORT_OPTIONS,
  activeFilterCount,
  filterMeals,
  type MealFilters,
  type ModeFilter,
  type PriceFilter,
  type SortKey,
} from '../lib/filters';
import { MealCard } from '../components/MealCard';
import { DemoNote, EmptyState } from '../components/ui';
import { useUi } from '../lib/ui';

function readFilters(sp: URLSearchParams): MealFilters {
  return {
    q: sp.get('q') ?? '',
    cuisine: sp.get('cuisine') ?? '',
    price: (sp.get('price') as PriceFilter) || 'any',
    veg: sp.get('veg') === '1',
    healthy: sp.get('healthy') === '1',
    highProtein: sp.get('protein') === '1',
    mode: (sp.get('mode') as ModeFilter) || 'any',
    sort: (sp.get('sort') as SortKey) || 'recommended',
  };
}

function writeFilters(f: MealFilters): URLSearchParams {
  const sp = new URLSearchParams();
  if (f.q) sp.set('q', f.q);
  if (f.cuisine) sp.set('cuisine', f.cuisine);
  if (f.price !== 'any') sp.set('price', f.price);
  if (f.veg) sp.set('veg', '1');
  if (f.healthy) sp.set('healthy', '1');
  if (f.highProtein) sp.set('protein', '1');
  if (f.mode !== 'any') sp.set('mode', f.mode);
  if (f.sort !== 'recommended') sp.set('sort', f.sort);
  return sp;
}

export default function Explore() {
  const [sp, setSp] = useSearchParams();
  const { openAi } = useUi();
  const f = readFilters(sp);
  const set = (patch: Partial<MealFilters>) => setSp(writeFilters({ ...f, ...patch }), { replace: true });
  const results = useMemo(() => filterMeals(MEALS, f), [sp.toString()]); // eslint-disable-line react-hooks/exhaustive-deps
  const count = activeFilterCount(f);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black tracking-tight md:text-4xl">Explore</h1>
          <p className="mt-1 text-muted">Search and filter every meal in the demo catalogue.</p>
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="explore-search" className="sr-only">
          Search by meal, cuisine or partner name
        </label>
        <div className="relative">
          <Search size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="explore-search"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Search by meal, cuisine or partner"
            className="w-full rounded-2xl border border-line bg-white py-3.5 pl-11 pr-11 text-base shadow-card placeholder:text-muted focus:border-brand-500 focus:outline-none"
          />
          {f.q && (
            <button
              type="button"
              onClick={() => set({ q: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-cream"
              aria-label="Clear search"
            >
              <X size={18} aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Cuisine categories">
        <button type="button" className="chip" aria-pressed={!f.cuisine} onClick={() => set({ cuisine: '' })}>
          All cuisines
        </button>
        {CUISINES.map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={f.cuisine === c} onClick={() => set({ cuisine: f.cuisine === c ? '' : c })}>
            {c}
          </button>
        ))}
      </div>

      <div className="card mt-4 flex flex-wrap items-center gap-3 p-3 md:p-4" role="group" aria-label="Filters">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold">
          <SlidersHorizontal size={16} className="text-brand-600" aria-hidden /> Filters
        </span>
        <select
          aria-label="Price"
          value={f.price}
          onChange={(e) => set({ price: e.target.value as PriceFilter })}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium"
        >
          {PRICE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <button type="button" className="chip" aria-pressed={f.veg} onClick={() => set({ veg: !f.veg })}>
          <span className={`h-2.5 w-2.5 rounded-full ${f.veg ? 'bg-emerald-400' : 'bg-success'}`} aria-hidden /> Vegetarian
        </button>
        <button type="button" className="chip" aria-pressed={f.healthy} onClick={() => set({ healthy: !f.healthy })}>
          Healthy
        </button>
        <button type="button" className="chip" aria-pressed={f.highProtein} onClick={() => set({ highProtein: !f.highProtein })}>
          High protein
        </button>
        <select
          aria-label="Fulfilment mode"
          value={f.mode}
          onChange={(e) => set({ mode: e.target.value as ModeFilter })}
          className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium"
        >
          <option value="any">Any fulfilment</option>
          <option value="delivery">Delivery</option>
          <option value="campusDrop">Campus Drop pickup</option>
        </select>
        <div className="ml-auto flex items-center gap-2">
          <select
            aria-label="Sort by"
            value={f.sort}
            onChange={(e) => set({ sort: e.target.value as SortKey })}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                Sort: {o.label}
              </option>
            ))}
          </select>
          {count > 0 && (
            <button type="button" className="btn-ghost text-brand-700" onClick={() => setSp(writeFilters({ ...EMPTY_FILTERS, sort: f.sort }), { replace: true })}>
              <X size={16} aria-hidden /> Clear ({count})
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        Showing <strong className="text-charcoal">{results.length}</strong> of {MEALS.length} demo meals
        {f.mode === 'delivery' && ' · all demo partners offer delivery'}
      </p>

      <div className="mt-4">
        {results.length === 0 ? (
          <EmptyState
            icon={<Search size={26} aria-hidden />}
            title="No demo meals match these filters"
            body="Try removing a filter or widening the price range. Campus AI can also suggest the closest option."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" className="btn-primary" onClick={() => setSp(new URLSearchParams(), { replace: true })}>
                  Clear all filters
                </button>
                <button type="button" className="btn-secondary" onClick={() => openAi(f.q || 'cheapest meal')}>
                  <Bot size={16} aria-hidden /> Ask Campus AI
                </button>
              </div>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((m) => (
              <MealCard key={m.id} meal={m} />
            ))}
          </div>
        )}
      </div>

      <DemoNote className="mt-8">
        Fictional demo catalogue for prototype only — not real Swiggy listings, prices or live availability. Ratings and times are demo values.
      </DemoNote>
    </div>
  );
}
