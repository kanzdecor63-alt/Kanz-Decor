import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { WA_LINK } from './config';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', product_name: new URLSearchParams(window.location.search).get('product') || '', message: '' });
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  function update(key, value) { setForm(current => ({ ...current, [key]: value })); }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setStatus('');
    if (!supabase) { setStatus('Enquiry form is not configured yet. Please contact us on WhatsApp.'); setBusy(false); return; }
    const { error } = await supabase.from('enquiries').insert({ name: form.name.trim(), email: form.email.trim() || null, phone: form.phone.trim() || null, product_name: form.product_name.trim() || null, message: form.message.trim(), subject: 'Website enquiry' });
    setBusy(false);
    if (error) setStatus('We could not send your enquiry right now. Please try WhatsApp instead.');
    else { setStatus('Thank you! Your enquiry has been sent.'); setForm({ name: '', email: '', phone: '', product_name: '', message: '' }); }
  }
  return <section id="contact" className="bg-[#F8ECD9] px-6 py-20 md:px-[4.5%]"><div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-start"><div><p className="font-sans text-xs font-semibold tracking-[.3em] text-golddk">LET'S CONNECT</p><h2 className="mt-3 font-serif text-4xl font-semibold text-cocoa md:text-5xl">Find something you love?</h2><p className="mt-4 max-w-lg font-serif text-xl leading-relaxed text-cocoa/80">Ask us about pricing, custom requests, availability, or international orders.</p><a href={WA_LINK} target="_blank" rel="noopener" className="mt-6 inline-block rounded-full bg-golddk px-7 py-3 font-sans text-sm font-semibold text-white">Enquire on WhatsApp</a></div><form onSubmit={submit} className="space-y-4 rounded-sm bg-white/80 p-6 ring-1 ring-golddk/20"><div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm text-cocoa">Your name<input required value={form.name} onChange={e=>update('name',e.target.value)} className="mt-1 w-full rounded border border-golddk/30 bg-white px-3 py-2.5" /></label><label className="block text-sm text-cocoa">Email<input type="email" value={form.email} onChange={e=>update('email',e.target.value)} className="mt-1 w-full rounded border border-golddk/30 bg-white px-3 py-2.5" /></label></div><div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm text-cocoa">Phone / WhatsApp<input value={form.phone} onChange={e=>update('phone',e.target.value)} className="mt-1 w-full rounded border border-golddk/30 bg-white px-3 py-2.5" /></label><label className="block text-sm text-cocoa">Product (optional)<input value={form.product_name} onChange={e=>update('product_name',e.target.value)} className="mt-1 w-full rounded border border-golddk/30 bg-white px-3 py-2.5" /></label></div><label className="block text-sm text-cocoa">How can we help?<textarea required rows="4" value={form.message} onChange={e=>update('message',e.target.value)} className="mt-1 w-full rounded border border-golddk/30 bg-white px-3 py-2.5" /></label><button disabled={busy} className="rounded-full bg-gradient-to-r from-golddk to-gold px-7 py-3 font-sans text-sm font-semibold text-white disabled:opacity-60">{busy ? 'Sending…' : 'Send enquiry'}</button>{status && <p role="status" className="text-sm text-cocoa">{status}</p>}</form></div></section>;
}

