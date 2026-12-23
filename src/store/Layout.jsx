import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LOGO } from '../storefrontAssets';
import { CONTACT, SOCIAL, WA_LINK } from './config';
import { categoriesOf, useProducts } from './products';
import { useCompare } from './compareContext';
import { useShop } from './shopContext';
import { useAuth } from './auth';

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

const Icon = ({ d, fill }) => <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const ICONS = {
  heart: 'M12 20.5s-7.5-4.6-9.2-9.2C1.6 8 3.4 5 6.6 5c1.9 0 3.3 1 4.1 2.3h.6C12.1 6 13.5 5 15.4 5c3.2 0 5 3 3.8 6.3-1.7 4.6-7.2 9.2-7.2 9.2z',
  bag: 'M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 016 0v2',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5',
};
function IconLink({ to, label, icon, count, active, className = '' }) {
  return (
    <Link to={to} aria-label={label} title={label} className={'relative grid h-10 w-10 place-items-center rounded-full text-cocoa transition hover:bg-gold/15 ' + (active ? 'text-golddk ' : '') + className}>
      <Icon d={ICONS[icon]} fill={active && icon === 'user'} />
      {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-golddk px-1 font-sans text-[10px] font-semibold text-white">{count > 99 ? '99+' : count}</span>}
    </Link>
  );
}

const NAV = [['/', 'Home'], ['/shop', 'Shop'], ['/about', 'About'], ['/compare', 'Compare'], ['/contact', 'Contact']];

export function SiteHeader({ overlay = false }) {
  const { count } = useCompare();
  const { cartCount, wishCount } = useShop();
  const { user, name, isTeam } = useAuth();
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

  const isActive = (to) => (to === '/' ? pathname === '/' : to === '/shop' ? pathname === '/shop' || pathname.startsWith('/product') : pathname === to);
  const underline = (active) => 'pb-1 border-b-2 ' + (active ? 'border-gold' : 'border-transparent hover:border-gold/60');
  const bar = 'border-b border-golddk/20 bg-ivory/95 px-6 backdrop-blur md:px-[4.5%]';
  const wrap = overlay
    ? 'fixed inset-x-0 top-0 z-40 px-6 transition-all duration-300 md:px-[4.5%] ' + (scrolled ? 'border-b border-golddk/20 bg-ivory/95 py-2 shadow-md backdrop-blur' : 'pt-6')
    : 'sticky top-0 z-40 py-3 ' + bar;
  const badge = (n) => n > 0 && <span className="ml-1.5 inline-grid h-5 min-w-5 place-items-center rounded-full bg-golddk px-1 font-sans text-[11px] font-semibold text-white">{n}</span>;

  return (
    <header className={wrap}>
      <div className={'flex justify-between ' + (big ? 'items-start' : 'items-center')}>
        <Link to="/" aria-label="Kanz Decor home">
          <img src={LOGO} alt="Kanz Decor — Elevate Your Space" className={'transition-all duration-300 ' + (big ? 'w-44 md:w-72' : 'w-16 md:w-24')} />
        </Link>
        <nav className={'hidden items-center gap-9 text-xl text-cocoa md:flex ' + (big ? 'pt-5' : '')}>
          {NAV.map(([to, label]) => (
            <Link key={to} to={to} className={'flex items-center ' + underline(isActive(to))}>{label}{to === '/compare' && badge(count)}</Link>
          ))}
        </nav>
        <div className={'flex items-center gap-3 ' + (big ? 'mt-3 md:mt-4' : '')}>
          <div className="flex items-center">
            <IconLink to="/wishlist" label="Wishlist" icon="heart" count={wishCount} className="hidden md:grid" />
            <IconLink to="/cart" label="Cart" icon="bag" count={cartCount} />
            {user
              ? <Link to="/account" aria-label="My profile" title="My profile" className="ml-1 hidden h-10 w-10 place-items-center sm:grid"><span className="grid h-8 w-8 place-items-center rounded-full bg-golddk font-sans text-sm font-semibold text-white ring-2 ring-white/70">{(name || user.email || '?').trim().slice(0, 1).toUpperCase()}</span></Link>
              : <IconLink to="/account" label="Log in / Create account" icon="user" className="hidden sm:grid" />}
          </div>
          {isTeam
            ? <a href="/admin" className="whitespace-nowrap rounded-full bg-gradient-to-r from-golddk to-gold px-5 py-2.5 font-sans text-xs font-semibold tracking-widest text-white shadow-md shadow-gold/40 ring-1 ring-white/60 transition hover:brightness-110">DASHBOARD</a>
            : <a href={WA_LINK} target="_blank" rel="noopener" className="whitespace-nowrap rounded-full bg-gradient-to-r from-golddk to-gold px-5 py-2.5 font-sans text-xs font-semibold tracking-widest text-white shadow-md shadow-gold/40 ring-1 ring-white/60 transition hover:brightness-110">ENQUIRE</a>}
          <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full border border-golddk/40 p-2 text-cocoa md:hidden">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
          </button>
        </div>
      </div>
      {open && (
        <div className="mt-3 rounded-sm bg-white p-4 text-lg text-cocoa shadow-xl ring-1 ring-golddk/20 md:hidden">
          {NAV.map(([to, label]) => (
            <Link key={to} to={to} className={'flex items-center py-2 ' + (isActive(to) ? 'font-semibold text-golddk' : '')}>{label}{to === '/compare' && badge(count)}</Link>
          ))}
          <div className="my-2 border-t border-golddk/20" />
          <Link to="/wishlist" className="flex items-center py-2">Wishlist{badge(wishCount)}</Link>
          <Link to="/cart" className="flex items-center py-2">Cart{badge(cartCount)}</Link>
          {isTeam && <a href="/admin" className="flex items-center py-2 font-semibold text-golddk">Dashboard</a>}
          <Link to="/account" className="flex items-center py-2">{user ? `My account${name ? ' (' + name.split(' ')[0] + ')' : ''}` : 'Login / Sign up'}</Link>
        </div>
      )}
    </header>
  );
}

const FootLink = ({ to, children }) => <li><Link to={to} className="inline-block py-1 transition hover:text-gold">{children}</Link></li>;
const FootHead = ({ children }) => <h3 className="font-sans text-xs font-semibold tracking-[.25em] text-gold">{children}</h3>;

export function SiteFooter() {
  const { products } = useProducts();
  const { user } = useAuth();
  const cats = categoriesOf(products).slice(0, 6);
  const social = Object.entries(SOCIAL).filter(([, url]) => url);
  const hasContact = CONTACT.email || CONTACT.phone || CONTACT.address || CONTACT.hours;
  return (
    <footer className="bg-cocoa text-white/80">
      <div className="border-b border-white/10 px-6 py-8 md:px-[4.5%]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
          <div>
            <p className="font-serif text-2xl text-white md:text-3xl">Need help choosing the right piece?</p>
            <p className="mt-1 font-serif text-lg text-white/70">Message us and we will help you find it.</p>
          </div>
          <a href={WA_LINK} target="_blank" rel="noopener" className="whitespace-nowrap rounded-full bg-gradient-to-r from-golddk to-gold px-8 py-3.5 font-sans text-sm font-semibold tracking-wide text-white shadow-lg shadow-black/30 transition hover:brightness-110">Chat on WhatsApp</a>
        </div>
      </div>

      <div className="px-6 py-12 md:px-[4.5%]">
        <div className="mx-auto grid max-w-7xl gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="font-serif text-3xl font-semibold tracking-wide text-white">KANZ <span className="text-gold">DECOR</span></p>
            <p className="mt-1 font-sans text-[10px] font-semibold tracking-[.3em] text-gold">ELEVATE YOUR SPACE</p>
            <p className="mt-4 max-w-sm font-serif text-lg leading-relaxed text-white/70">Premium home decor with character: hand-painted and carved pieces, lighting, frames and seasonal decoration for every room.</p>
            {social.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {social.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener" className="rounded-full border border-white/25 px-4 py-1.5 font-sans text-xs font-semibold capitalize text-white/85 transition hover:border-gold hover:text-gold">{name}</a>)}
              </div>
            )}
          </div>

          <nav aria-label="Shop">
            <FootHead>SHOP</FootHead>
            <ul className="mt-3 font-serif text-lg">
              <FootLink to="/shop">All products</FootLink>
              {cats.map((c) => <FootLink key={c.name} to={`/shop?category=${encodeURIComponent(c.name)}`}>{c.name}</FootLink>)}
              <FootLink to="/compare">Compare</FootLink>
            </ul>
          </nav>

          <nav aria-label="Company and account">
            <FootHead>COMPANY</FootHead>
            <ul className="mt-3 font-serif text-lg">
              <FootLink to="/about">About us</FootLink>
              <FootLink to="/contact">Contact</FootLink>
            </ul>
            <div className="mt-6"><FootHead>MY ACCOUNT</FootHead></div>
            <ul className="mt-3 font-serif text-lg">
              <FootLink to="/account">{user ? 'My profile' : 'Log in / Sign up'}</FootLink>
              <FootLink to="/cart">Cart</FootLink>
              <FootLink to="/wishlist">Wishlist</FootLink>
            </ul>
          </nav>

          <div>
            <FootHead>GET IN TOUCH</FootHead>
            <ul className="mt-3 space-y-2 font-serif text-lg">
              <li><a href={WA_LINK} target="_blank" rel="noopener" className="transition hover:text-gold">WhatsApp enquiry</a></li>
              {CONTACT.email && <li><a href={`mailto:${CONTACT.email}`} className="break-all transition hover:text-gold">{CONTACT.email}</a></li>}
              {CONTACT.phone && <li><a href={`tel:${CONTACT.phone.replace(/\s+/g, '')}`} className="transition hover:text-gold">{CONTACT.phone}</a></li>}
              {CONTACT.address && <li className="whitespace-pre-line text-white/70">{CONTACT.address}</li>}
              {CONTACT.hours && <li className="whitespace-pre-line text-white/70">{CONTACT.hours}</li>}
              {!hasContact && <li className="text-white/60">Send us a message and we will reply as soon as we can.</li>}
            </ul>
            <Link to="/contact" className="mt-4 inline-block rounded-full border border-white/30 px-6 py-2.5 font-sans text-xs font-semibold tracking-widest text-white transition hover:border-gold hover:text-gold">SEND AN ENQUIRY</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-6 py-5 md:px-[4.5%]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center font-sans text-xs text-white/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Kanz Decor. All rights reserved.</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="rounded-full border border-white/25 px-4 py-2 font-semibold tracking-widest text-white/80 transition hover:border-gold hover:text-gold">BACK TO TOP ↑</button>
        </div>
      </div>
    </footer>
  );
}
