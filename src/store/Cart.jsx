import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { SiteHeader } from './Layout';
import { Tile } from './ProductCard';
import { useProducts } from './products';
import { useShop } from './shopContext';
import { useAuth } from './auth';
import { buildCartMessage } from './cartMessage';
import { rupee } from './config';

export default function Cart() {
  const { products, loading } = useProducts();
  const { cart, setQty, removeFromCart, clearCart, toggleWish, inWish, maxQty } = useShop();
  const { user, name: accName, phone: accPhone, address: accAddress, openAuth } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const [tip, setTip] = useState(false);
  useEffect(() => { document.title = 'Cart — Kanz Decor'; }, []);
  useEffect(() => { if (accName && !name) setName(accName); if (accPhone && !phone) setPhone(accPhone); if (accAddress && !address) setAddress(accAddress); }, [accName, accPhone, accAddress]); // eslint-disable-line react-hooks/exhaustive-deps

  const lines = useMemo(() => cart.map((l) => ({ product: products.find((p) => p.key === l.key), qty: l.qty })).filter((l) => l.product), [cart, products]);
  const gone = cart.length - lines.length;
  const msg = useMemo(() => buildCartMessage({ lines, name: name.trim(), phone: phone.trim(), address: address.trim(), note: note.trim(), origin: window.location.origin }), [lines, name, phone, address, note]);
  const allPriced = lines.length > 0 && lines.every((l) => l.product.price != null);
  const total = allPriced ? lines.reduce((s, l) => s + l.product.price * l.qty, 0) : null;

  function onSend() {
    setSent(true);
    if (!supabase) return;
    // Also keep a copy in the admin Enquiries list (best effort; WhatsApp opens either way).
    supabase.from('enquiries').insert({
      name: (name || accName || 'Website visitor').trim(), email: user?.email || null, phone: phone.trim() || null,
      product_name: `Cart: ${lines.length} product${lines.length === 1 ? '' : 's'}, ${msg.pieces} piece${msg.pieces === 1 ? '' : 's'}`,
      message: msg.text, subject: 'Cart enquiry',
    }).then(() => {});
  }
  const input = 'w-full rounded border border-golddk/30 bg-white px-3 py-2.5 font-sans text-sm text-cocoa outline-none focus:border-golddk';

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-ivory px-6 pb-20 pt-8 md:px-[4.5%]">
        <div className="mx-auto max-w-7xl">
          <nav className="font-sans text-xs text-cocoa/60"><Link to="/" className="hover:text-golddk">Home</Link> / <span className="text-cocoa">Cart</span></nav>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-cocoa md:text-5xl">Your Cart</h1>

          {loading && cart.length > 0 ? (
            <p className="mt-10 font-serif text-2xl text-cocoa/70">Loading…</p>
          ) : !lines.length ? (
            <div className="mt-8 rounded-sm bg-white/70 p-10 text-center ring-1 ring-golddk/20">
              <p className="font-serif text-2xl text-cocoa">Your cart is empty.</p>
              {gone > 0 && <p className="mt-2 font-sans text-sm text-cocoa/60">Some saved items are no longer available.</p>}
              <div className="mt-6 flex flex-wrap justify-center gap-4">
                <Link to="/shop" className="rounded-full bg-gradient-to-r from-golddk to-gold px-8 py-3.5 font-sans text-sm font-semibold text-white">Browse the shop</Link>
                <Link to="/wishlist" className="rounded-full border border-golddk px-8 py-3.5 font-sans text-sm font-semibold text-golddk">View wishlist</Link>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
              <section>
                {gone > 0 && <p className="mb-3 font-sans text-sm text-cocoa/60">{gone} saved item{gone > 1 ? 's are' : ' is'} no longer available and {gone > 1 ? 'were' : 'was'} left out.</p>}
                <ul className="space-y-4">
                  {lines.map(({ product: p, qty }) => (
                    <li key={p.key} className="flex gap-4 rounded-sm bg-white/70 p-3 ring-1 ring-golddk/20 md:p-4">
                      <Link to={`/product/${p.key}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-cream md:h-28 md:w-28">{p.images[0] ? <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" /> : <Tile />}</Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="font-sans text-[10px] font-semibold uppercase tracking-[.18em] text-gold">{p.category}</p>
                        <Link to={`/product/${p.key}`} className="font-serif text-xl font-semibold leading-snug text-cocoa hover:text-golddk">{p.name}</Link>
                        <p className="mt-1 font-sans text-sm font-semibold text-golddk">{p.price != null ? `${rupee(p.price)} each` : 'Price on request'}</p>
                        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-3">
                          <div className="flex items-center rounded-full border border-golddk/40">
                            <button type="button" aria-label="Decrease quantity" onClick={() => setQty(p.key, qty - 1)} className="h-9 w-9 text-lg text-cocoa hover:text-golddk">−</button>
                            <span className="w-8 text-center font-sans text-sm font-semibold text-cocoa" aria-live="polite">{qty}</span>
                            <button type="button" aria-label="Increase quantity" disabled={qty >= maxQty} onClick={() => setQty(p.key, qty + 1)} className="h-9 w-9 text-lg text-cocoa hover:text-golddk disabled:opacity-30">+</button>
                          </div>
                          <button type="button" onClick={() => { if (!inWish(p.key)) toggleWish(p.key); removeFromCart(p.key); }} className="font-sans text-xs font-semibold text-golddk hover:underline">♡ Save for later</button>
                          <button type="button" onClick={() => removeFromCart(p.key)} className="font-sans text-xs font-semibold text-red-700 hover:underline">Remove</button>
                        </div>
                      </div>
                      {p.price != null && <p className="hidden shrink-0 font-sans text-sm font-semibold text-cocoa sm:block">{rupee(p.price * qty)}</p>}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => { if (confirm('Remove everything from your cart?')) clearCart(); }} className="mt-4 font-sans text-sm font-semibold text-golddk underline">Clear cart</button>
              </section>

              <aside className="lg:sticky lg:top-24 lg:self-start">
                <div className="rounded-sm bg-white/70 p-5 ring-1 ring-golddk/20 md:p-6">
                  <h2 className="font-serif text-2xl font-semibold text-cocoa">Enquiry summary</h2>
                  <dl className="mt-4 space-y-2 font-sans text-sm text-cocoa">
                    <div className="flex justify-between"><dt>Products</dt><dd className="font-semibold">{lines.length}</dd></div>
                    <div className="flex justify-between"><dt>Total quantity</dt><dd className="font-semibold">{msg.pieces}</dd></div>
                    {total != null && <div className="flex justify-between border-t border-golddk/20 pt-2"><dt>Estimated total</dt><dd className="font-semibold text-golddk">{rupee(total)}</dd></div>}
                  </dl>
                  <div className="mt-5 space-y-3">
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name (optional)" className={input} />
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Your phone (optional)" inputMode="tel" className={input} />
                    <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows="2" placeholder="Delivery address" autoComplete="street-address" className={input} />
                    <textarea value={note} onChange={(e) => setNote(e.target.value)} rows="3" placeholder="Anything to add? (colour, delivery city…)" className={input} />
                  </div>
                  {!user && <p className="mt-3 font-sans text-xs text-cocoa/60">Sending your enquiry needs a free account, so we can reply to you. It takes a minute.</p>}
                  {tip && user && <p className="mt-3 rounded bg-emerald-50 p-3 font-sans text-xs text-emerald-800" role="status">You are logged in. Tap “Send enquiry on WhatsApp” to continue.</p>}
                  <a href={msg.url} target="_blank" rel="noopener" onClick={(e) => { if (!user) { e.preventDefault(); openAuth('checkout', () => setTip(true)); return; } onSend(); }} className="mt-5 block rounded-full bg-gradient-to-r from-golddk to-gold px-6 py-3.5 text-center font-sans text-sm font-semibold tracking-wide text-white shadow-lg shadow-gold/30">{user ? 'Send enquiry on WhatsApp' : 'Log in to send enquiry'}</a>
                  {sent && <p className="mt-3 font-sans text-xs text-cocoa/70">WhatsApp should have opened with your list. If not, tap the button again. Your cart is kept until you clear it.</p>}
                  <details className="mt-4 font-sans text-xs text-cocoa/70">
                    <summary className="cursor-pointer font-semibold text-golddk">Preview message</summary>
                    <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap rounded bg-ivory p-3 font-sans text-xs leading-relaxed text-cocoa">{msg.text}</pre>
                  </details>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
