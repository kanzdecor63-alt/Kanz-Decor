import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SiteHeader } from './Layout';
import ProductCard from './ProductCard';
import { useProducts } from './products';
import { useShop } from './shopContext';
import { useAuth } from './auth';

export default function Wishlist() {
  const { products, loading } = useProducts();
  const { wish, addToCart } = useShop();
  const { user } = useAuth();
  useEffect(() => { document.title = 'Wishlist — Kanz Decor'; }, []);
  const items = wish.map((k) => products.find((p) => p.key === k)).filter(Boolean);
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-ivory px-6 pb-20 pt-8 md:px-[4.5%]">
        <div className="mx-auto max-w-7xl">
          <nav className="font-sans text-xs text-cocoa/60"><Link to="/" className="hover:text-golddk">Home</Link> / <span className="text-cocoa">Wishlist</span></nav>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-serif text-4xl font-semibold text-cocoa md:text-5xl">Your Wishlist</h1>
            {items.length > 1 && <button type="button" onClick={() => items.forEach((p) => addToCart(p.key, 1))} className="rounded-full border border-golddk px-6 py-2.5 font-sans text-xs font-semibold tracking-widest text-golddk hover:bg-gold hover:text-white">ADD ALL TO CART</button>}
          </div>
          {!user && <p className="mt-2 font-sans text-sm text-cocoa/70"><Link to="/account" className="font-semibold text-golddk underline">Log in</Link> to keep your wishlist on every device.</p>}
          {loading && wish.length > 0 ? (
            <p className="mt-10 font-serif text-2xl text-cocoa/70">Loading…</p>
          ) : items.length ? (
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.key} p={p} />)}</div>
          ) : (
            <div className="mt-8 rounded-sm bg-white/70 p-10 text-center ring-1 ring-golddk/20">
              <p className="font-serif text-2xl text-cocoa">Nothing saved yet.</p>
              <p className="mt-2 font-sans text-sm text-cocoa/60">Tap the ♡ on any product to save it here.</p>
              <Link to="/shop" className="mt-6 inline-block rounded-full bg-gradient-to-r from-golddk to-gold px-8 py-3.5 font-sans text-sm font-semibold text-white">Browse the shop</Link>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
