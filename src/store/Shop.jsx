import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SiteHeader } from './Layout';
import ProductCard from './ProductCard';
import { categoriesOf, useProducts } from './products';

const PAGE = 24;
const SORTS = [['new', 'Newest first'], ['az', 'Name: A to Z'], ['za', 'Name: Z to A'], ['low', 'Price: low to high'], ['high', 'Price: high to low']];

export default function Shop() {
  const { products, loading, note } = useProducts();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'All';
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [best, setBest] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [showFilters, setShowFilters] = useState(false);
  useEffect(() => { document.title = 'Shop — Kanz Decor'; }, []);
  useEffect(() => setLimit(PAGE), [category, q, sort, min, max, best]);

  const cats = useMemo(() => categoriesOf(products), [products]);
  const hasPrices = products.some((p) => p.price != null);
  const hasBest = products.some((p) => p.isBestSeller);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = products.filter((p) =>
      (category === 'All' || p.category === category) &&
      (!needle || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(needle)) &&
      (!best || p.isBestSeller) &&
      (min === '' || (p.price != null && p.price >= Number(min))) &&
      (max === '' || (p.price != null && p.price <= Number(max))));
    const price = (p, fallback) => (p.price == null ? fallback : p.price);
    if (sort === 'az') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'za') list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    if (sort === 'low') list = [...list].sort((a, b) => price(a, Infinity) - price(b, Infinity));
    if (sort === 'high') list = [...list].sort((a, b) => price(b, -1) - price(a, -1));
    return list;
  }, [products, category, q, sort, min, max, best]);

  const setCategory = (c) => { const next = new URLSearchParams(params); if (c === 'All') next.delete('category'); else next.set('category', c); setParams(next); };
  const filtersActive = category !== 'All' || q || min !== '' || max !== '' || best;
  const clear = () => { setQ(''); setMin(''); setMax(''); setBest(false); setParams({}); };
  const input = 'w-full rounded border border-golddk/30 bg-white px-3 py-2.5 font-sans text-sm text-cocoa outline-none focus:border-golddk';

  const panel = (
    <div className="space-y-7">
      <div>
        <label className="font-sans text-xs font-semibold tracking-[.2em] text-golddk">SEARCH</label>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className={input + ' mt-2'} />
      </div>
      <div>
        <p className="font-sans text-xs font-semibold tracking-[.2em] text-golddk">CATEGORY</p>
        <ul className="mt-2 space-y-1">
          {[{ name: 'All', count: products.length }, ...cats].map((c) => (
            <li key={c.name}>
              <button type="button" onClick={() => setCategory(c.name)} className={'flex w-full items-center justify-between rounded px-3 py-2 text-left font-sans text-sm transition-colors ' + (category === c.name ? 'bg-golddk text-white' : 'text-cocoa hover:bg-gold/10')}>
                {c.name}<span className={category === c.name ? 'text-white/80' : 'text-cocoa/50'}>{c.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {hasPrices && (
        <div>
          <p className="font-sans text-xs font-semibold tracking-[.2em] text-golddk">PRICE (₹)</p>
          <div className="mt-2 flex items-center gap-2">
            <input type="number" min="0" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Min" className={input} />
            <span className="text-cocoa/50">–</span>
            <input type="number" min="0" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Max" className={input} />
          </div>
        </div>
      )}
      {hasBest && (
        <label className="flex cursor-pointer items-center gap-3 font-sans text-sm text-cocoa">
          <input type="checkbox" checked={best} onChange={(e) => setBest(e.target.checked)} className="h-4 w-4 accent-[#8F6513]" /> Best sellers only
        </label>
      )}
      {filtersActive && <button type="button" onClick={clear} className="font-sans text-sm font-semibold text-golddk underline">Clear all filters</button>}
    </div>
  );

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-ivory px-6 pb-20 pt-8 md:px-[4.5%]">
        <div className="mx-auto max-w-7xl">
          <nav className="font-sans text-xs text-cocoa/60"><Link to="/" className="hover:text-golddk">Home</Link> / <span className="text-cocoa">Shop</span></nav>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-cocoa md:text-5xl">Shop {category !== 'All' && <span className="text-gold">· {category}</span>}</h1>
          {note && <p className="mt-2 text-sm text-cocoa/70">{note}</p>}
          <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <button type="button" onClick={() => setShowFilters(!showFilters)} className="mb-4 w-full rounded-full border border-golddk px-5 py-2.5 font-sans text-xs font-semibold tracking-widest text-golddk lg:hidden">{showFilters ? 'HIDE FILTERS' : 'SHOW FILTERS'}</button>
              <div className={(showFilters ? 'block' : 'hidden') + ' rounded-sm bg-white/70 p-5 ring-1 ring-golddk/20 lg:block'}>{panel}</div>
            </aside>
            <section>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="font-sans text-sm text-cocoa/70">{loading ? 'Loading…' : `${filtered.length} ${filtered.length === 1 ? 'piece' : 'pieces'}`}</p>
                <label className="flex items-center gap-2 font-sans text-sm text-cocoa">Sort by
                  <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded border border-golddk/30 bg-white px-3 py-2 text-sm outline-none focus:border-golddk">
                    {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </label>
              </div>
              {loading ? (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-sm bg-cream" />)}</div>
              ) : filtered.length ? (
                <>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-5 xl:grid-cols-4">{filtered.slice(0, limit).map((p) => <ProductCard key={p.key} p={p} />)}</div>
                  {filtered.length > limit && <div className="mt-10 text-center"><button type="button" onClick={() => setLimit(limit + PAGE)} className="rounded-full border border-golddk px-8 py-3 font-sans text-xs font-semibold tracking-widest text-golddk hover:bg-gold hover:text-white">LOAD MORE</button></div>}
                </>
              ) : (
                <div className="rounded-sm bg-white/70 p-10 text-center ring-1 ring-golddk/20">
                  <p className="font-serif text-2xl text-cocoa">No products match your filters.</p>
                  <button type="button" onClick={clear} className="mt-4 font-sans text-sm font-semibold text-golddk underline">Clear all filters</button>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
