import { Link } from 'react-router-dom';
import { rupee } from './config';
import { useCompare } from './compareContext';
import { useShop } from './shopContext';

export const Tile = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F7ECD8] to-[#EBD5AA]">
    <span className="font-serif text-5xl text-gold/80">K</span>
    <span className="mt-1 font-serif text-xs italic text-cocoa/60">Photo coming soon</span>
  </div>
);

export default function ProductCard({ p }) {
  const { has, toggle, full } = useCompare();
  const { inWish, toggleWish, addToCart, qtyOf } = useShop();
  const liked = inWish(p.key);
  const inCart = qtyOf(p.key);
  const on = has(p.key);
  const img = p.images[0];
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-sm bg-white/70 ring-1 ring-golddk/20 transition hover:shadow-lg hover:ring-golddk/50">
      <button type="button" onClick={() => toggleWish(p.key)} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={liked} className="absolute right-2 top-2 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow transition hover:scale-105">
        <svg viewBox="0 0 24 24" className={'h-5 w-5 ' + (liked ? 'fill-red-600 text-red-600' : 'fill-none text-cocoa')} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M12 20.5s-7.5-4.6-9.2-9.2C1.6 8 3.4 5 6.6 5c1.9 0 3.3 1 4.1 2.3h.6C12.1 6 13.5 5 15.4 5c3.2 0 5 3 3.8 6.3-1.7 4.6-7.2 9.2-7.2 9.2z" /></svg>
      </button>
      <Link to={`/product/${p.key}`} className="flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden bg-cream">
          {img ? <img src={img} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <Tile />}
          {p.isBestSeller && <span className="absolute left-2 top-2 rounded-full bg-golddk px-2.5 py-1 font-sans text-[10px] font-semibold tracking-wider text-white">BEST SELLER</span>}
        </div>
        <div className="p-3 pb-1 md:p-4 md:pb-1">
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[.18em] text-gold">{p.category}</p>
          <h3 className="mt-1 line-clamp-2 min-h-[2.6em] font-serif text-lg font-semibold leading-snug text-cocoa">{p.name}</h3>
        </div>
      </Link>
      <div className="px-3 pb-3 md:px-4 md:pb-4">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
        <p className="whitespace-nowrap font-sans text-sm font-semibold text-golddk">{p.price != null ? rupee(p.price) : 'Price on request'}</p>
        <button type="button" onClick={() => toggle(p.key)} disabled={!on && full} title={!on && full ? 'Compare list is full (4). Remove one first.' : on ? 'Remove from compare' : 'Add to compare'}
          className={'whitespace-nowrap rounded-full border px-3 py-1 font-sans text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ' + (on ? 'border-golddk bg-golddk text-white' : 'border-golddk/50 text-golddk hover:bg-gold/10')}>
          {on ? '✓ Compare' : '+ Compare'}
        </button>
      </div>
      <button type="button" onClick={() => addToCart(p.key)} className="mt-3 w-full rounded-full bg-cocoa px-3 py-2 font-sans text-xs font-semibold tracking-wide text-white transition hover:bg-golddk">
        {inCart ? `✓ In cart (${inCart}) · Add +1` : 'Add to cart'}
      </button>
      </div>
    </div>
  );
}
