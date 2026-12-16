import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SiteHeader } from './Layout';
import ProductCard, { Tile } from './ProductCard';
import { useProducts } from './products';
import { rupee, wa } from './config';

export default function ProductPage() {
  const { key } = useParams();
  const { products, loading } = useProducts();
  const product = products.find((p) => p.key === key);
  const [active, setActive] = useState(0);
  useEffect(() => setActive(0), [key]);
  useEffect(() => { document.title = product ? `${product.name} — Kanz Decor` : 'Kanz Decor'; }, [product]);

  const related = useMemo(() => {
    if (!product) return [];
    const others = products.filter((p) => p.key !== product.key);
    const same = others.filter((p) => p.category === product.category);
    const rest = others.filter((p) => p.category !== product.category);
    return [...same, ...rest].slice(0, 4);
  }, [products, product]);

  if (loading) return <><SiteHeader /><main className="min-h-screen bg-ivory px-6 py-20 text-center font-serif text-2xl text-cocoa/70">Loading…</main></>;
  if (!product) return (
    <><SiteHeader /><main className="min-h-screen bg-ivory px-6 py-20 text-center">
      <h1 className="font-serif text-4xl text-cocoa">Product not found</h1>
      <p className="mt-3 text-cocoa/70">It may have been removed or is no longer available.</p>
      <Link to="/shop" className="mt-6 inline-block rounded-full bg-golddk px-7 py-3 font-sans text-sm font-semibold text-white">Back to shop</Link>
    </main></>
  );

  const imgs = product.images;
  const cur = imgs[Math.min(active, Math.max(imgs.length - 1, 0))];
  const step = (d) => setActive((active + d + imgs.length) % imgs.length);

  return (
    <>
      <SiteHeader />
      <main className="bg-ivory px-6 pb-20 pt-8 md:px-[4.5%]">
        <div className="mx-auto max-w-7xl">
          <nav className="font-sans text-xs text-cocoa/60">
            <Link to="/" className="hover:text-golddk">Home</Link> / <Link to="/shop" className="hover:text-golddk">Shop</Link> / <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-golddk">{product.category}</Link> / <span className="text-cocoa">{product.name}</span>
          </nav>
          <div className="mt-6 grid gap-8 md:grid-cols-2 lg:gap-14">
            <div>
              <div className="relative aspect-square overflow-hidden rounded-sm bg-cream ring-1 ring-golddk/20">
                {cur ? <img src={cur} alt={product.name} className="h-full w-full object-cover" /> : <Tile />}
                {imgs.length > 1 && (
                  <>
                    <button type="button" aria-label="Previous image" onClick={() => step(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 px-3 py-2 text-xl text-cocoa shadow hover:bg-white">‹</button>
                    <button type="button" aria-label="Next image" onClick={() => step(1)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/85 px-3 py-2 text-xl text-cocoa shadow hover:bg-white">›</button>
                  </>
                )}
              </div>
              {imgs.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-3">
                  {imgs.map((src, i) => (
                    <button key={src + i} type="button" onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} className={'aspect-square overflow-hidden rounded-sm bg-cream ring-2 transition ' + (i === active ? 'ring-golddk' : 'ring-transparent hover:ring-golddk/40')}>
                      <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="md:pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="font-sans text-xs font-semibold uppercase tracking-[.2em] text-gold hover:text-golddk">{product.category}</Link>
                {product.isBestSeller && <span className="rounded-full bg-golddk px-3 py-1 font-sans text-[10px] font-semibold tracking-wider text-white">BEST SELLER</span>}
              </div>
              <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-cocoa md:text-5xl">{product.name}</h1>
              <p className="mt-5 font-sans text-2xl font-semibold text-golddk">{product.price != null ? rupee(product.price) : 'Price on request'}</p>
              <div className="my-6 h-px w-16 bg-golddk" />
              <h2 className="font-sans text-xs font-semibold tracking-[.2em] text-cocoa">DESCRIPTION</h2>
              <p className="mt-3 whitespace-pre-line font-serif text-xl leading-relaxed text-cocoa/85">{product.description || 'Contact us for more details about this piece.'}</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href={wa(product.name)} target="_blank" rel="noopener" className="rounded-full bg-gradient-to-r from-golddk to-gold px-8 py-3.5 font-sans text-sm font-semibold tracking-wide text-white shadow-lg shadow-gold/30">Enquire on WhatsApp</a>
                <Link to={`/?product=${encodeURIComponent(product.name)}#contact`} className="rounded-full border border-golddk px-8 py-3.5 font-sans text-sm font-semibold tracking-wide text-golddk hover:bg-white/60">Send an enquiry</Link>
              </div>
            </div>
          </div>
          {related.length > 0 && (
            <section className="mt-20">
              <div className="mb-6 flex items-end justify-between gap-4">
                <h2 className="font-serif text-3xl font-semibold text-cocoa md:text-4xl">You May Also Like</h2>
                <Link to="/shop" className="font-sans text-xs font-semibold tracking-widest text-golddk hover:underline">SEE ALL →</Link>
              </div>
              <div className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">{related.map((p) => <ProductCard key={p.key} p={p} />)}</div>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
