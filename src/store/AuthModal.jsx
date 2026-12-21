import { useEffect } from 'react';
import { useAuth } from './auth';
import AuthForms from './AuthForms';

const COPY = {
  checkout: ['Log in to send your enquiry', 'Create a free account or log in. We use your details to reply on WhatsApp and to keep your cart safe.', 'Not now'],
  browse: ['Create your free account', 'Save your cart and wishlist on every device and get faster replies from us.', 'Maybe later'],
  login: ['Welcome to Kanz Decor', 'Log in or create a free account.', 'Close'],
};

export default function AuthModal() {
  const { prompt, user, closeAuth, finishAuth } = useAuth();
  const open = !!prompt && !user;

  useEffect(() => { if (prompt && user) closeAuth(); }, [prompt, user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') closeAuth(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, closeAuth]);
  if (!open) return null;

  const [title, sub, later] = COPY[prompt.reason] || COPY.login;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-cocoa/55 sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) closeAuth(); }}>
      <div role="dialog" aria-modal="true" aria-label={title} className="relative max-h-[94dvh] w-full overflow-y-auto overscroll-contain rounded-t-2xl bg-[#FDF7EC] p-5 pb-8 shadow-2xl sm:max-w-md sm:rounded-2xl sm:p-7">
        <button type="button" onClick={closeAuth} aria-label="Close" className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-xl text-cocoa hover:bg-gold/15">✕</button>
        <h2 className="pr-10 font-serif text-3xl font-semibold leading-tight text-cocoa">{title}</h2>
        <p className="mb-5 mt-2 font-serif text-lg leading-snug text-cocoa/80">{sub}</p>
        <AuthForms onDone={finishAuth} defaultMode="signup" compact />
        <button type="button" onClick={closeAuth} className="mt-4 w-full py-2 text-center font-sans text-sm font-semibold text-cocoa/60 hover:text-cocoa">{later}</button>
      </div>
    </div>
  );
}
