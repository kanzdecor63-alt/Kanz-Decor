import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SiteHeader } from './Layout';
import Contact from './Contact';
import { CONTACT, WA_LINK } from './config';

export default function ContactPage() {
  useEffect(() => { document.title = 'Contact — Kanz Decor'; }, []);
  const details = [
    ['Email', CONTACT.email, CONTACT.email && `mailto:${CONTACT.email}`],
    ['Phone', CONTACT.phone, CONTACT.phone && `tel:${CONTACT.phone.replace(/\s+/g, '')}`],
    ['Address', CONTACT.address, null],
    ['Hours', CONTACT.hours, null],
  ].filter(([, v]) => v);
  return (
    <>
      <SiteHeader />
      <main className="bg-ivory">
        <section className="bg-gradient-to-br from-[#FDF7EC] via-[#F8ECD9] to-[#F1DFC4] px-6 py-14 md:px-[4.5%] md:py-20">
          <div className="mx-auto max-w-7xl">
            <nav className="font-sans text-xs text-cocoa/60"><Link to="/" className="hover:text-golddk">Home</Link> / <span className="text-cocoa">Contact</span></nav>
            <h1 className="mt-6 font-serif text-5xl font-semibold text-cocoa md:text-6xl">Contact Us</h1>
            <p className="mt-4 max-w-2xl font-serif text-xl text-cocoa/85">Questions about a piece, prices or availability? Send us a message and we will get back to you.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <a href={WA_LINK} target="_blank" rel="noopener" className="rounded-sm bg-white/80 p-5 ring-1 ring-golddk/20 transition hover:ring-golddk/60">
                <p className="font-sans text-xs font-semibold tracking-[.2em] text-golddk">WHATSAPP</p>
                <p className="mt-2 font-serif text-xl font-semibold text-cocoa">Chat with us →</p>
              </a>
              {details.map(([label, value, href]) => {
                const inner = <><p className="font-sans text-xs font-semibold tracking-[.2em] text-golddk">{label.toUpperCase()}</p><p className="mt-2 whitespace-pre-line font-serif text-xl font-semibold text-cocoa">{value}</p></>;
                const cls = 'rounded-sm bg-white/80 p-5 ring-1 ring-golddk/20';
                return href ? <a key={label} href={href} className={cls + ' transition hover:ring-golddk/60'}>{inner}</a> : <div key={label} className={cls}>{inner}</div>;
              })}
            </div>
          </div>
        </section>
        <Contact />
      </main>
    </>
  );
}
