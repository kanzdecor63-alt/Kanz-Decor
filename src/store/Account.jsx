import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SiteHeader } from './Layout';
import { useAuth } from './auth';
import { useShop } from './shopContext';

import AuthForms, { friendly } from './AuthForms';

const input = 'w-full rounded border border-golddk/30 bg-white px-3 py-3 font-sans text-base text-cocoa outline-none focus:border-golddk sm:py-2.5 sm:text-sm';
const Field = ({ label, children }) => <label className="block"><span className="mb-1 block font-sans text-xs font-semibold tracking-wider text-cocoa/70">{label}</span>{children}</label>;
const btn = 'w-full rounded-full bg-gradient-to-r from-golddk to-gold px-6 py-3.5 font-sans text-sm font-semibold tracking-wide text-white shadow-lg shadow-gold/30 disabled:opacity-60';

function AuthPanel() {
  return <div className="mx-auto mt-8 w-full max-w-md rounded-sm bg-white/70 p-6 ring-1 ring-golddk/20 md:p-8"><AuthForms defaultMode="login" /></div>;
}

function NewPassword() {
  const { setNewPassword } = useAuth();
  const [pw, setPw] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function submit(e) { e.preventDefault(); setBusy(true); setError(''); try { if (pw.length < 6) throw new Error('Password must be at least 6 characters.'); await setNewPassword(pw); } catch (err) { setError(friendly(err.message)); } finally { setBusy(false); } }
  return (
    <form onSubmit={submit} className="mx-auto mt-8 w-full max-w-md space-y-4 rounded-sm bg-white/70 p-6 ring-1 ring-golddk/20 md:p-8">
      <h2 className="font-serif text-2xl font-semibold text-cocoa">Set a new password</h2>
      <Field label="New password"><input type="password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" className={input} /></Field>
      {error && <p className="font-sans text-sm text-red-700">{error}</p>}
      <button disabled={busy} className={btn}>{busy ? 'Saving…' : 'Save password'}</button>
    </form>
  );
}

function Profile() {
  const { user, name, phone, address, updateProfile, signOut } = useAuth();
  const { cartCount, wishCount } = useShop();
  const [f, setF] = useState({ name, phone, address });
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(''); const [error, setError] = useState('');
  useEffect(() => setF({ name, phone, address }), [name, phone, address]);
  const initial = (name || user.email || '?').trim().slice(0, 1).toUpperCase();
  const since = user.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';
  async function save(e) {
    e.preventDefault(); setMsg(''); setError('');
    if (f.phone.trim() && !/^\+?[0-9\s-]{10,15}$/.test(f.phone.trim())) { setError('Please enter a valid mobile number (10 digits).'); return; }
    setBusy(true);
    try { await updateProfile(f); setMsg('Profile saved.'); } catch (err) { setError(friendly(err.message)); } finally { setBusy(false); }
  }
  return (
    <div className="mx-auto mt-8 grid max-w-4xl gap-6 md:grid-cols-[1fr_280px]">
      <form onSubmit={save} className="space-y-4 rounded-sm bg-white/70 p-5 ring-1 ring-golddk/20 md:p-8">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-golddk font-serif text-2xl text-white">{initial}</span>
          <div className="min-w-0"><h2 className="truncate font-serif text-2xl font-semibold text-cocoa">{name || 'Your profile'}</h2>{since && <p className="font-sans text-xs text-cocoa/60">Member since {since}</p>}</div>
        </div>
        <Field label="Email"><input value={user.email || ''} disabled className={input + ' bg-ivory text-cocoa/60'} /></Field>
        <Field label="Full name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" className={input} /></Field>
        <Field label="Mobile number"><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" autoComplete="tel" className={input} /></Field>
        <Field label="Address"><textarea rows="3" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} autoComplete="street-address" placeholder="House / street, city, state and pincode" className={input} /></Field>
        {error && <p className="font-sans text-sm text-red-700" role="alert">{error}</p>}
        {msg && <p className="font-sans text-sm text-emerald-700" role="status">{msg}</p>}
        <button disabled={busy} className={btn + ' md:w-auto'}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
      <div className="space-y-4">
        <Link to="/cart" className="block rounded-sm bg-white/70 p-5 ring-1 ring-golddk/20 transition hover:ring-golddk/60"><p className="font-sans text-xs font-semibold tracking-[.2em] text-golddk">MY CART</p><p className="mt-1 font-serif text-xl font-semibold text-cocoa">{cartCount} {cartCount === 1 ? 'item' : 'items'} →</p></Link>
        <Link to="/wishlist" className="block rounded-sm bg-white/70 p-5 ring-1 ring-golddk/20 transition hover:ring-golddk/60"><p className="font-sans text-xs font-semibold tracking-[.2em] text-golddk">MY WISHLIST</p><p className="mt-1 font-serif text-xl font-semibold text-cocoa">{wishCount} saved →</p></Link>
        <button type="button" onClick={signOut} className="w-full rounded-full border border-golddk px-6 py-3 font-sans text-sm font-semibold text-golddk hover:bg-white/60">Sign out</button>
      </div>
    </div>
  );
}

export default function Account() {
  const { user, ready, recovery, name } = useAuth();
  useEffect(() => { document.title = 'My account — Kanz Decor'; }, []);
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-ivory px-6 pb-20 pt-8 md:px-[4.5%]">
        <div className="mx-auto max-w-7xl">
          <nav className="font-sans text-xs text-cocoa/60"><Link to="/" className="hover:text-golddk">Home</Link> / <span className="text-cocoa">Account</span></nav>
          <h1 className="mt-3 text-center font-serif text-4xl font-semibold text-cocoa md:text-5xl">{user && !recovery ? `Hello${name ? ', ' + name.split(' ')[0] : ''}` : 'My Account'}</h1>
          {!user && <p className="mt-2 text-center font-serif text-xl text-cocoa/80">Log in or create an account to keep your cart and wishlist on every device.</p>}
          {!ready ? <p className="mt-10 text-center font-serif text-2xl text-cocoa/70">Loading…</p> : recovery && user ? <NewPassword /> : user ? <Profile /> : <AuthPanel />}
        </div>
      </main>
    </>
  );
}
