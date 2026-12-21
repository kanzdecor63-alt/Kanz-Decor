import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SiteHeader } from './Layout';
import { categoriesOf, useProducts } from './products';
import { WA_LINK } from './config';

const VALUES = [
  ['Handcrafted character', 'Hand-painted and carved wooden pieces with the warmth and detail that only skilled hands can give.'],
  ['Curated with care', 'Every piece is chosen to bring beauty, comfort and style to everyday living, from shelves to dining tables.'],
  ['Personal service', 'Message us on WhatsApp or send an enquiry. We help you choose, answer your questions and confirm availability.'],
];

export default function About() {
  const { products } = useProducts();
  const cats = categoriesOf(products);
  useEffect(() => { document.title = 'About — Kanz Decor'; }, []);
  return (
    <>
      <SiteHeader />
      <main className="bg-ivory">
        <section className="bg-gradient-to-br from-[#FDF7EC] via-[#F8ECD9] to-[#F1DFC4] px-6 py-16 md:px-[4.5%] md:py-24">
          <div className="mx-auto max-w-7xl">
            <nav className="font-sans text-xs text-cocoa/60"><Link to="/" className="hover:text-golddk">Home</Link> / <span className="text-cocoa">About</span></nav>
            <p className="mt-8 font-sans text-xs font-semibold tracking-[.3em] text-golddk">ABOUT US</p>
            <h1 className="mt-3 max-w-3xl font-serif text-5xl font-semibold leading-[1.05] text-cocoa md:text-6xl">Elevate your space with pieces that feel <em className="font-medium text-gold">truly yours</em></h1>
          </div>
        </section>

        <section className="px-6 py-16 md:px-[4.5%] md:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2 lg:gap-16">
            <div>
              <p className="font-sans text-xs font-semibold tracking-[.3em] text-golddk">OUR STORY</p>
              <h2 className="mt-3 font-serif text-4xl font-semibold text-cocoa md:text-5xl">Premium home decor, made to be lived with</h2>
              <p className="mt-5 font-serif text-xl leading-relaxed text-cocoa/85">Kanz Decor brings together timeless decor pieces for the home: hand-painted boxes and trays, carved wooden accents, lighting, frames and seasonal decoration.</p>
              <p className="mt-4 font-serif text-xl leading-relaxed text-cocoa/85">We believe a home feels finished when its details have character. That is why we focus on pieces with texture, colour and craft, the kind that start conversations and look just as good years from now.</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/shop" className="rounded-full bg-gradient-to-r from-golddk to-gold px-8 py-3.5 font-sans text-sm font-semibold tracking-wide text-white shadow-lg shadow-gold/30">Shop the collection</Link>
                <Link to="/contact" className="rounded-full border border-golddk px-8 py-3.5 font-sans text-sm font-semibold tracking-wide text-golddk hover:bg-white/60">Contact us</Link>
              </div>
            </div>
            <div className="overflow-hidden rounded-sm ring-1 ring-golddk/20">
              <img src="/hero/hero-2.webp" alt="A styled living room with a marble and gold coffee table" className="aspect-[4/3] w-full object-cover" />
            </div>
          </div>
        </section>

        <section className="bg-[#F8ECD9] px-6 py-16 md:px-[4.5%] md:py-20">
          <div className="mx-auto max-w-7xl">
            <p className="font-sans text-xs font-semibold tracking-[.3em] text-golddk">WHAT WE STAND FOR</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold text-cocoa md:text-5xl">Why Kanz Decor</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {VALUES.map(([t, d], i) => (
                <div key={t} className="rounded-sm bg-white/70 p-7 ring-1 ring-golddk/20">
                  <span className="font-serif text-4xl text-gold">0{i + 1}</span>
                  <h3 className="mt-3 font-serif text-2xl font-semibold text-cocoa">{t}</h3>
                  <p className="mt-3 font-serif text-lg leading-relaxed text-cocoa/80">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {cats.length > 0 && (
          <section className="px-6 py-16 md:px-[4.5%] md:py-20">
            <div className="mx-auto max-w-7xl">
              <p className="font-sans text-xs font-semibold tracking-[.3em] text-golddk">WHAT WE OFFER</p>
              <h2 className="mt-3 font-serif text-4xl font-semibold text-cocoa md:text-5xl">Explore by category</h2>
              <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {cats.map((c) => (
                  <Link key={c.name} to={`/shop?category=${encodeURIComponent(c.name)}`} className="group rounded-sm bg-white/70 p-6 ring-1 ring-golddk/20 transition hover:shadow-lg hover:ring-golddk/50">
                    <h3 className="font-serif text-2xl font-semibold text-cocoa">{c.name}</h3>
                    <p className="mt-1 font-sans text-sm text-cocoa/60">{c.count} {c.count === 1 ? 'piece' : 'pieces'}</p>
                    <p className="mt-4 font-sans text-xs font-semibold tracking-widest text-golddk group-hover:underline">VIEW →</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="bg-cocoa px-6 py-14 text-center md:px-[4.5%]">
          <h2 className="font-serif text-3xl font-semibold text-white md:text-4xl">Looking for something specific?</h2>
          <p className="mx-auto mt-3 max-w-xl font-serif text-xl text-white/80">Tell us what you have in mind and we will help you find the right piece.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <a href={WA_LINK} target="_blank" rel="noopener" className="rounded-full bg-gradient-to-r from-golddk to-gold px-8 py-3.5 font-sans text-sm font-semibold tracking-wide text-white">Chat on WhatsApp</a>
            <Link to="/contact" className="rounded-full border border-white/60 px-8 py-3.5 font-sans text-sm font-semibold tracking-wide text-white hover:bg-white/10">Send an enquiry</Link>
          </div>
        </section>
      </main>
    </>
  );
}
