import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LOGO } from '../storefrontAssets';
import { WA_LINK } from './config';
import { categoriesOf, useProducts } from './products';

export function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export function SiteHeader({ overlay = false }) {
  const { products } = useProducts();
  const cats = categoriesOf(products);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname, hash } = useLocation();
  useEffect(() => setOpen(false), [pathname, hash]);
  // On the home page the header floats over the hero; once the page scrolls it becomes a solid, compact bar that stays on screen.
  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlay]);
  const big = overlay && !scrolled;

  const onHome = pathname === '/' && !hash;
  const onShop = pathname === '/shop' || pathname.startsWith('/product');
  const underline = (active) => 'pb-1 border-b-2 ' + (active ? 'border-gold' : 'border-transparent hover:border-gold/60');
  const bar = 'border-b border-golddk/20 bg-ivory/95 px-6 backdrop-blur md:px-[4.5%]';
  const wrap = overlay
    ? 'fixed inset-x-0 top-0 z-40 px-6 transition-all duration-300 md:px-[4.5%] ' + (scrolled ? 'border-b border-golddk/20 bg-ivory/95 py-2 shadow-md backdrop-blur' : 'pt-6')
    : 'sticky top-0 z-40 py-3 ' + bar;

  return (
    <header className={wrap}>
      <div className={'flex justify-between ' + (big ? 'items-start' : 'items-center')}>
        <Link to="/" aria-label="Kanz Decor home">
          <img src={LOGO} alt="Kanz Decor — Elevate Your Space" className={'transition-all duration-300 ' + (big ? 'w-44 md:w-72' : 'w-16 md:w-24')} />
        </Link>
        <nav className={'hidden items-center gap-10 text-xl text-cocoa md:flex ' + (big ? 'pt-5' : '')}>
          <Link to="/" className={underline(onHome)}>Home</Link>
          <Link to="/shop" className={underline(onShop)}>Shop</Link>
          <Link to="/#contact" className={underline(false)}>About</Link>
          <div className="group relative">
            <Link to="/shop" className={underline(false)}>Collections<span className="ml-1 text-sm">⌄</span></Link>
            {cats.length > 0 && (
              <div className="invisible absolute left-0 top-full z-40 min-w-[230px] pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="rounded-sm bg-white p-2 shadow-xl ring-1 ring-golddk/20">
                  {cats.map((c) => (
                    <Link key={c.name} to={`/shop?category=${encodeURIComponent(c.name)}`} className="flex justify-between px-4 py-2 font-sans text-sm text-cocoa hover:bg-ivory">
                      {c.name}<span className="text-cocoa/50">{c.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Link to="/#contact" className={underline(false)}>Contact</Link>
        </nav>
        <div className={'flex items-center gap-3 ' + (big ? 'mt-3 md:mt-4' : '')}>
          <a href={WA_LINK} target="_blank" rel="noopener" className="whitespace-nowrap rounded-full bg-gradient-to-r from-golddk to-gold px-5 py-2.5 font-sans text-xs font-semibold tracking-widest text-white shadow-md shadow-gold/40 ring-1 ring-white/60 transition hover:brightness-110">ENQUIRE</a>
          <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full border border-golddk/40 p-2 text-cocoa md:hidden">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
          </button>
        </div>
      </div>
      {open && (
        <div className="mt-3 rounded-sm bg-white p-4 text-lg text-cocoa shadow-xl ring-1 ring-golddk/20 md:hidden">
          <Link to="/" className="block py-2">Home</Link>
          <Link to="/shop" className="block py-2">Shop</Link>
          {cats.map((c) => <Link key={c.name} to={`/shop?category=${encodeURIComponent(c.name)}`} className="block py-1.5 pl-4 font-sans text-sm text-cocoa/75">{c.name} <span className="text-cocoa/40">({c.count})</span></Link>)}
          <Link to="/#contact" className="block py-2">About</Link>
          <Link to="/#contact" className="block py-2">Contact</Link>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-cocoa px-6 py-8 text-center text-sm text-white/80">
      <p className="font-serif text-2xl text-white">KANZ DECOR</p>
      <p className="mt-2">Elevate Your Space</p>
      <p className="mt-4">© {new Date().getFullYear()} Kanz Decor. All rights reserved.</p>
      <a href="/admin" className="mt-3 inline-block text-xs text-white/50 underline">Admin</a>
    </footer>
  );
}
