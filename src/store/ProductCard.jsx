import { Link } from 'react-router-dom';
import { rupee } from './config';

export const Tile = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F7ECD8] to-[#EBD5AA]">
    <span className="font-serif text-5xl text-gold/80">K</span>
    <span className="mt-1 font-serif text-xs italic text-cocoa/60">Photo coming soon</span>
  </div>
);

export default function ProductCard({ p }) {
  const img = p.images[0];
  return (
    <Link to={`/product/${p.key}`} className="group flex flex-col overflow-hidden rounded-sm bg-white/70 ring-1 ring-golddk/20 transition hover:shadow-lg hover:ring-golddk/50">
      <div className="relative aspect-square overflow-hidden bg-cream">
        {img ? <img src={img} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <Tile />}
        {p.isBestSeller && <span className="absolute left-2 top-2 rounded-full bg-golddk px-2.5 py-1 font-sans text-[10px] font-semibold tracking-wider text-white">BEST SELLER</span>}
      </div>
      <div className="flex flex-1 flex-col p-3 md:p-4">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[.18em] text-gold">{p.category}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.6em] font-serif text-lg font-semibold leading-snug text-cocoa">{p.name}</h3>
        <p className="mt-2 font-sans text-sm font-semibold text-golddk">{p.price != null ? rupee(p.price) : 'Price on request'}</p>
      </div>
    </Link>
  );
}
