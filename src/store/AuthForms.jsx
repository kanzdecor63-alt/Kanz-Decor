import { useState } from 'react';
import { useAuth } from './auth';

const input = 'w-full rounded border border-golddk/30 bg-white px-3 py-3 font-sans text-base text-cocoa outline-none focus:border-golddk sm:py-2.5 sm:text-sm';
const btn = 'w-full rounded-full bg-gradient-to-r from-golddk to-gold px-6 py-3.5 font-sans text-sm font-semibold tracking-wide text-white shadow-lg shadow-gold/30 disabled:opacity-60';
const Field = ({ label, hint, children }) => (
  <label className="block"><span className="mb-1 block font-sans text-xs font-semibold tracking-wider text-cocoa/70">{label}</span>{children}{hint && <span className="mt-1 block font-sans text-[11px] text-cocoa/50">{hint}</span>}</label>
);
export const validMobile = (v = '') => { const d = v.replace(/\D/g, ''); return /^\+?[\d\s().-]+$/.test(v.trim()) && d.length >= 10 && d.length <= 13; };
export const friendly = (m = '') =>
  /invalid login/i.test(m) ? 'Email or password is incorrect.'
  : /already registered|already been registered/i.test(m) ? 'An account with this email already exists. Please log in.'
  : /not confirmed/i.test(m) ? 'Please confirm your email first. Open the link we emailed you, then log in.'
  : /email rate limit|over_email_send_rate_limit/i.test(m) ? 'Too many sign-up emails were sent recently. Please try again in an hour, or ask the site owner to turn off "Confirm email" in Supabase.'
  : /rate limit|too many/i.test(m) ? 'Too many attempts. Please wait a few minutes and try again.'
  : /signups? (not allowed|are disabled|is disabled)|signup is disabled/i.test(m) ? 'New sign-ups are switched off for this website right now.'
  : /database error saving new user/i.test(m) ? 'Could not save the new account. The site owner needs to run supabase/customer-setup.sql in Supabase.'
  : /password.*(weak|short|at least)/i.test(m) ? 'Please choose a stronger password (at least 6 characters).'
  : /invalid.*email|unable to validate email/i.test(m) ? 'Please enter a valid email address.'
  : /failed to fetch|networkerror|network request failed/i.test(m) ? 'Could not connect. Please check your internet and try again.'
  : m || 'Something went wrong. Please try again.';

function PasswordInput({ value, onChange, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} required minLength={6} value={value} onChange={onChange} autoComplete={autoComplete} placeholder={placeholder} className={input + ' pr-16'} />
      <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 font-sans text-xs font-semibold text-golddk" aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
    </div>
  );
}

// onDone is called once the customer is logged in (after log in, or right after creating an account).
export default function AuthForms({ onDone, defaultMode = 'signup', compact = false }) {
  const { signIn, signUp, resetPassword } = useAuth();
  const [mode, setMode] = useState(defaultMode); // login | signup | forgot
  const [f, setF] = useState({ name: '', phone: '', email: '', address: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [detail, setDetail] = useState('');
  const set = (k) => (e) => setF((c) => ({ ...c, [k]: e.target.value }));
  const go = (m) => { setMode(m); setError(''); setInfo(''); };

  async function submit(e) {
    e.preventDefault(); setError(''); setInfo(''); setDetail('');
    try {
      if (mode === 'signup') {
        if (!validMobile(f.phone)) throw Object.assign(new Error('Please enter a valid mobile number (10 digits).'), { fromServer: false });
        if (f.address.trim().length < 8) throw Object.assign(new Error('Please enter your full address.'), { fromServer: false });
        if (f.password.length < 6) throw Object.assign(new Error('Password must be at least 6 characters.'), { fromServer: false });
        if (f.password !== f.confirm) throw Object.assign(new Error('Passwords do not match.'), { fromServer: false });
      }
      setBusy(true);
      if (mode === 'login') { await signIn(f.email, f.password); onDone?.(); }
      else if (mode === 'signup') {
        const r = await signUp(f);
        if (r.loggedIn) onDone?.();
        else setInfo('Account created! Please open the confirmation link we emailed you, then log in.');
      } else { await resetPassword(f.email); setInfo('If this email has an account, a reset link is on its way.'); }
    } catch (err) { setError(friendly(err.message)); setDetail(err.fromServer === false ? '' : (err.message || '')); }
    finally { setBusy(false); }
  }

  return (
    <div>
      {mode !== 'forgot' && (
        <div className="mb-5 grid grid-cols-2 rounded-full bg-ivory p-1 font-sans text-sm font-semibold">
          {[['signup', 'Create account'], ['login', 'Log in']].map(([m, l]) => <button key={m} type="button" onClick={() => go(m)} className={'rounded-full py-2.5 transition ' + (mode === m ? 'bg-golddk text-white' : 'text-cocoa')}>{l}</button>)}
        </div>
      )}
      <form onSubmit={submit} className={compact ? 'space-y-3' : 'space-y-4'}>
        {mode === 'forgot' && <><h2 className="font-serif text-2xl font-semibold text-cocoa">Reset your password</h2><p className="font-sans text-sm text-cocoa/70">Enter your email and we will send you a reset link.</p></>}
        {mode === 'signup' && (
          <>
            <Field label="Full name"><input required value={f.name} onChange={set('name')} autoComplete="name" className={input} /></Field>
            <Field label="Mobile number"><input required value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" placeholder="e.g. 98765 43210" className={input} /></Field>
          </>
        )}
        <Field label="Email"><input type="email" required value={f.email} onChange={set('email')} autoComplete="email" className={input} /></Field>
        {mode === 'signup' && <Field label="Address" hint="House / street, city, state and pincode"><textarea required rows="3" value={f.address} onChange={set('address')} autoComplete="street-address" className={input} /></Field>}
        {mode !== 'forgot' && <Field label="Password"><PasswordInput value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></Field>}
        {mode === 'signup' && <Field label="Confirm password"><PasswordInput value={f.confirm} onChange={set('confirm')} autoComplete="new-password" /></Field>}
        {error && <div role="alert"><p className="font-sans text-sm text-red-700">{error}</p>{detail && detail !== error && <p className="mt-1 break-words font-sans text-[11px] text-cocoa/50">Details: {detail}</p>}</div>}
        {info && <p className="rounded bg-emerald-50 p-3 font-sans text-sm text-emerald-800" role="status">{info}</p>}
        <button disabled={busy} className={btn}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : mode === 'signup' ? 'Create account' : 'Send reset link'}</button>
      </form>
      <div className="mt-4 text-center font-sans text-sm text-cocoa/70">
        {mode === 'login' && <button type="button" onClick={() => go('forgot')} className="font-semibold text-golddk underline">Forgot password?</button>}
        {mode === 'forgot' && <button type="button" onClick={() => go('login')} className="font-semibold text-golddk underline">Back to log in</button>}
      </div>
    </div>
  );
}
