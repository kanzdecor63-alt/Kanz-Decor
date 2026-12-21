import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SiteHeader } from './Layout';
import { Tile } from './ProductCard';
import { MAX_COMPARE, useCompare } from './compareContext';
import { useProducts } from './products';
import { rupee, wa } from './config';

// Size / material are stored inside the description text ("Size: … Material: …" or "Made of …").
function specsOf(p) {
  const d = p.description || '';
  const size = /Size:\s*(.+?)(?:\.\s*Material:|\.?\s*$)/.exec(d);
  const mat = /(?:Material:|Made of:?)\s*(.+?)\.?\s*$/.exec(d);
  return { size: size ? size[1].trim() : '', material: mat ? mat[1].trim() : '' };
}
const plainDescription = (p) => (p.description || '').replace(/\.?\s*(Size|Material):[\s\S]*$/, '').trim();

const ROWS = [
  { label: 'Category', val: (p) => p.category },
  { label: 'Price', val: (p) => (p.price != null ? rupee(p.price) : 'Price on request') },
  { label: 'Best seller', val: (p) => (p.isBestSeller ? 'Yes' : 'No') },
  { label: 'Size', val: (p) => specsOf(p).size || '—' },
  { label: 'Material', val: (p) => specsOf(p).material || '—' },
  { label: 'Photos', val: (p) => String(p.images.length) },
  { label: 'Description', val: (p) => plainDescription(p) || '—' },
];

function Picker({ products, chosen, onPick, onClose }) {
  const [q, setQ] = useState('');
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const list = products.filter((p) => !q.trim() || `${p.name} ${p.category}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <div role="dialog" aria-label="Add a product to compare" className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-sm bg-ivory shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 border-b border-golddk/20 p-4">
          <h2 className="font-serif text-2xl font-semibold text-cocoa">Add a product</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full px-3 py-1 text-xl text-cocoa/60 hover:bg-white">×</button>
        </div>
        <div className="p-4 pb-2"><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full rounded border border-golddk/30 bg-white px-3 py-2.5 font-sans text-sm outline-none focus:border-golddk" /></div>
        <ul className="overflow-y-auto p-2">
          {list.map((p) => {
            const picked = chosen.includes(p.key);
            return (
              <li key={p.key}>
                <button type="button" disabled={picked} onClick={() => onPick(p.key)} className="flex w-full items-center gap-3 rounded p-2 text-left hover:bg-white disabled:opacity-40">
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-cream">{p.images[0] ? <img src={p.images[0]} alt="" className="h-full w-full object-cover" /> : <Tile />}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-serif text-lg text-cocoa">{p.name}</span><span className="block font-sans text-[11px] uppercase tracking-wider text-gold">{p.category}</span></span>
                  <span className="font-sans text-xs font-semibold text-golddk">{picked ? 'Added' : '+ Add'}</span>
                </button>
              </li>
            );
          })}
          {!list.length && <li className="p-6 text-center font-sans text-sm text-cocoa/60">No products found.</li>}
        </ul>
      </div>
    </div>
  );
}

export default function Compare() {
  const { products, loading } = useProducts();
  const { keys, add, remove, clear } = useCompare();
  const [picker, setPicker] = useState(false);
  const [onlyDiff, setOnlyDiff] = useState(false);
  useEffect(() => { document.title = 'Compare products — Kanz Decor'; }, []);

  const selected = useMemo(() => keys.map((k) => products.find((p) => p.key === k)).filter(Boolean), [keys, products]);
  const canAdd = selected.length < MAX_COMPARE;
  const cols = selected.length + (canAdd ? 1 : 0);
  const grid = { gridTemplateColumns: `130px repeat(${cols}, minmax(210px, 1fr))` };

  const rows = ROWS.map((r) => ({ ...r, values: selected.map(r.val) }))
    .filter((r) => !onlyDiff || selected.length < 2 || new Set(r.values).size > 1);
  const prices = selected.map((p) => p.price).filter((v) => v != null);
  const lowest = prices.length > 1 && new Set(prices).size > 1 ? Math.min(...prices) : null;

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-ivory px-6 pb-20 pt-8 md:px-[4.5%]">
        <div className="mx-auto max-w-7xl">
          <nav className="font-sans text-xs text-cocoa/60"><Link to="/" className="hover:text-golddk">Home</Link> / <span className="text-cocoa">Compare</span></nav>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-4xl font-semibold text-cocoa md:text-5xl">Compare Products</h1>
              <p className="mt-2 max-w-xl font-serif text-xl text-cocoa/80">Put up to {MAX_COMPARE} pieces side by side and pick the one that suits your space.</p>
            </div>
            {selected.length > 0 && (
              <div className="flex flex-wrap items-center gap-4 font-sans text-sm">
                {selected.length > 1 && <label className="flex cursor-pointer items-center gap-2 text-cocoa"><input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} className="h-4 w-4 accent-[#8F6513]" /> Show only differences</label>}
                <button type="button" onClick={clear} className="font-semibold text-golddk underline">Clear all</button>
              </div>
            )}
          </div>

          {loading ? (
            <p className="mt-16 text-center font-serif text-2xl text-cocoa/70">Loading…</p>
          ) : selected.length === 0 ? (
            <div className="mt-10 rounded-sm bg-white/70 p-10 text-center ring-1 ring-golddk/20">
              <p className="font-serif text-3xl text-cocoa">Nothing to compare yet</p>
              <p className="mx-auto mt-3 max-w-md font-sans text-sm text-cocoa/70">Add products here, or tap “+ COMPARE” on any product while you browse the shop.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <button type="button" onClick={() => setPicker(true)} className="rounded-full bg-gradient-to-r from-golddk to-gold px-8 py-3 font-sans text-sm font-semibold text-white shadow-lg shadow-gold/30">+ Add products</button>
                <Link to="/shop" className="rounded-full border border-golddk px-8 py-3 font-sans text-sm font-semibold text-golddk hover:bg-white/60">Browse shop</Link>
              </div>
            </div>
          ) : (
            <div className="mt-8 overflow-x-auto rounded-sm bg-white/70 ring-1 ring-golddk/20">
              <div className="min-w-max">
                {/* product heads */}
                <div className="grid border-b border-golddk/20" style={grid}>
                  <div className="sticky left-0 z-10 bg-[#FBF4E6]" />
                  {selected.map((p) => (
                    <div key={p.key} className="relative p-4">
                      <button type="button" onClick={() => remove(p.key)} aria-label={`Remove ${p.name}`} className="absolute right-6 top-6 z-10 rounded-full bg-white/90 px-2.5 py-0.5 text-lg leading-6 text-cocoa shadow hover:bg-white">×</button>
                      <Link to={`/product/${p.key}`} className="block">
                        <div className="aspect-square overflow-hidden rounded-sm bg-cream">{p.images[0] ? <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" /> : <Tile />}</div>
                        <h2 className="mt-3 font-serif text-xl font-semibold leading-snug text-cocoa hover:text-golddk">{p.name}</h2>
                      </Link>
                      <a href={wa(p.name)} target="_blank" rel="noopener" className="mt-3 inline-block rounded-full bg-gradient-to-r from-golddk to-gold px-5 py-2 font-sans text-xs font-semibold tracking-wider text-white">ENQUIRE</a>
                    </div>
                  ))}
                  {canAdd && (
                    <div className="p-4">
                      <button type="button" onClick={() => setPicker(true)} className="grid aspect-square w-full place-items-center rounded-sm border-2 border-dashed border-golddk/40 text-center font-sans text-sm font-semibold text-golddk hover:bg-white/60">
                        <span><span className="block text-3xl leading-none">+</span>Add product</span>
                      </button>
                    </div>
                  )}
                </div>
                {/* spec rows */}
                {rows.map((r, i) => (
                  <div key={r.label} className={'grid ' + (i % 2 ? 'bg-white/50' : '')} style={grid}>
                    <div className={'sticky left-0 z-10 border-r border-golddk/10 px-4 py-4 font-sans text-xs font-semibold uppercase tracking-[.15em] text-golddk ' + (i % 2 ? 'bg-[#FDF8EF]' : 'bg-[#FBF4E6]')}>{r.label}</div>
                    {r.values.map((v, k) => (
                      <div key={selected[k].key} className={'px-4 py-4 font-serif text-lg leading-snug text-cocoa ' + (r.label === 'Price' ? 'font-sans text-base font-semibold text-golddk' : '')}>
                        {v}
                        {r.label === 'Price' && lowest != null && selected[k].price === lowest && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 font-sans text-[10px] font-semibold text-emerald-700">LOWEST</span>}
                      </div>
                    ))}
                    {canAdd && <div />}
                  </div>
                ))}
                {!rows.length && <p className="p-6 text-center font-sans text-sm text-cocoa/70">These products have no differences in the details above.</p>}
              </div>
            </div>
          )}
          {selected.length === 1 && <p className="mt-4 text-center font-sans text-sm text-cocoa/70">Add at least one more product to compare.</p>}
        </div>
      </main>
      {picker && <Picker products={products} chosen={keys} onPick={(k) => { add(k); }} onClose={() => setPicker(false)} />}
    </>
  );
}
