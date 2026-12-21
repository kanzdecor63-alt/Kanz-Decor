import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SiteHeader } from './Layout';
import { Tile } from './ProductCard';
import { useProducts } from './products';
import { useCompare } from './compareContext';
import { rupee, wa } from './config';

export default function ComparePage() {
  const { products, loading } = useProducts();
  const { keys, toggle, remove, clear, max } = useCompare();
  const [q, setQ] = useState('');
  useEffect(() => { document.title = 'Compare products — Kanz Decor'; }, []);

  const selected = keys.map((k) => products.find((p) => p.key === k)).filter(Boolean);
  const full = selected.length >= max;
  const matches = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return products.filter((p) => !keys.includes(p.key) && (!needle || `${p.name} ${p.category}`.toLowerCase().includes(needle))).slice(0, 60);
  }, [products, keys, q]);

  const rows = [
    ['Price', (p) => <span className="font-semibold text-golddk">{p.price != null ? rupee(p.price) : 'Price on request'}</span>],
    ['Category', (p) => p.category],
    ['Best seller', (p) => (p.isBestSeller ? <span className="font-semibold text-golddk">✓ Yes</span> : <span className="text-cocoa/40">—</span>)],
    ['Photos', (p) => p.images.length || <span className="text-cocoa/40">—</span>],
    ['Description', (p) => <span className="whitespace-pre-line text-cocoa/85">{p.description || '—'}</span>],
    ['', (p) => (
      <div className="flex flex-col gap-2">
        <Link to={`/product/${p.key}`} className="rounded-full bg-golddk px-4 py-2 text-center font-sans text-xs font-semibold tracking-wide text-white">View details</Link>
        <a href={wa(p.name)} target="_blank" rel="noopener" className="rounded-full border border-golddk px-4 py-2 text-center font-sans text-xs font-semibold tracking-wide text-golddk">Enquire</a>
      </div>
    )],
  ];
  const cols = `150px repeat(${selected.length}, minmax(0, 1fr))`;

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-ivory px-6 pb-20 pt-8 md:px-[4.5%]">
        <div className="mx-auto max-w-7xl">
          <nav className="font-sans text-xs text-cocoa/60"><Link to="/" className="hover:text-golddk">Home</Link> / <span className="text-cocoa">Compare</span></nav>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-4xl font-semibold text-cocoa md:text-5xl">Compare Products</h1>
              <p className="mt-2 max-w-xl font-serif text-xl text-cocoa/80">Pick up to {max} pieces and see them side by side. Use “+ Compare” on any product.</p>
            </div>
            {selected.length > 0 && <button type="button" onClick={clear} className="font-sans text-sm font-semibold text-golddk underline">Clear all</button>}
          </div>

          {loading ? (
            <p className="mt-10 font-serif text-2xl text-cocoa/70">Loading…</p>
          ) : (
            <>
              {selected.length > 0 && (
                <div className="mt-8 overflow-x-auto rounded-sm bg-white/70 ring-1 ring-golddk/20">
                  <div className="grid" style={{ gridTemplateColumns: cols, minWidth: 150 + selected.length * 230 }}>
                    <div className="sticky left-0 z-10 border-b border-golddk/15 bg-ivory p-4" />
                    {selected.map((p) => (
                      <div key={p.key} className="relative border-b border-l border-golddk/15 p-4">
                        <button type="button" onClick={() => remove(p.key)} aria-label={`Remove ${p.name}`} className="absolute right-2 top-2 z-10 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-cocoa shadow hover:text-red-700">✕</button>
                        <Link to={`/product/${p.key}`} className="block">
                          <div className="aspect-square overflow-hidden rounded-sm bg-cream">{p.images[0] ? <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" /> : <Tile />}</div>
                          <h2 className="mt-3 font-serif text-xl font-semibold leading-snug text-cocoa">{p.name}</h2>
                        </Link>
                      </div>
                    ))}
                    {rows.map(([label, render], r) => (
                      <div key={r} className="contents">
                        <div className="sticky left-0 z-10 border-b border-golddk/15 bg-ivory p-4 font-sans text-xs font-semibold tracking-[.2em] text-golddk">{label.toUpperCase()}</div>
                        {selected.map((p) => <div key={p.key} className="border-b border-l border-golddk/15 p-4 font-serif text-lg leading-relaxed text-cocoa">{render(p)}</div>)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selected.length === 1 && <p className="mt-4 font-sans text-sm text-cocoa/70">Add at least one more product below to compare.</p>}

              <section className="mt-10 rounded-sm bg-white/70 p-5 ring-1 ring-golddk/20 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl font-semibold text-cocoa">{selected.length ? 'Add another product' : 'Choose products to compare'} <span className="font-sans text-sm font-normal text-cocoa/60">({selected.length}/{max})</span></h2>
                  <Link to="/shop" className="font-sans text-xs font-semibold tracking-widest text-golddk hover:underline">BROWSE SHOP →</Link>
                </div>
                {full ? (
                  <p className="mt-3 font-sans text-sm text-cocoa/70">You have {max} products selected. Remove one to add another.</p>
                ) : (
                  <>
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="mt-4 w-full rounded border border-golddk/30 bg-white px-3 py-2.5 font-sans text-sm text-cocoa outline-none focus:border-golddk md:max-w-sm" />
                    <ul className="mt-4 grid max-h-80 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                      {matches.map((p) => (
                        <li key={p.key}>
                          <button type="button" onClick={() => toggle(p.key)} className="flex w-full items-center gap-3 rounded-sm bg-ivory p-2 text-left ring-1 ring-golddk/15 transition hover:ring-golddk/60">
                            <span className="h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-cream">{p.images[0] ? <img src={p.images[0]} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="grid h-full w-full place-items-center bg-gradient-to-br from-[#F7ECD8] to-[#EBD5AA] font-serif text-2xl text-gold/80">K</span>}</span>
                            <span className="min-w-0 flex-1"><span className="block truncate font-serif text-base font-semibold text-cocoa">{p.name}</span><span className="block font-sans text-[11px] uppercase tracking-wider text-gold">{p.category}</span></span>
                            <span className="font-sans text-lg font-semibold text-golddk">+</span>
                          </button>
                        </li>
                      ))}
                      {!matches.length && <li className="font-sans text-sm text-cocoa/60">No products match “{q}”.</li>}
                    </ul>
                  </>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </>
  );
}
