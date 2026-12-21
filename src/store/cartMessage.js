import { WHATSAPP_NUMBER, rupee } from './config';

// lines: [{ product, qty }]
export function buildCartMessage({ lines, name, phone, address, note, origin }) {
  const pieces = lines.reduce((n, l) => n + l.qty, 0);
  const build = (withLinks) => {
    let m = `Hello Kanz Decor! I would like to enquire about the following ${lines.length === 1 ? 'product' : 'products'}:\n\n`;
    lines.forEach((l, i) => {
      const p = l.product;
      m += `${i + 1}. ${p.name}\n   Category: ${p.category}\n   Quantity: ${l.qty}`;
      if (p.price != null) m += `\n   Price: ${rupee(p.price)} each`;
      if (withLinks) m += `\n   ${origin}/product/${p.key}`;
      m += '\n\n';
    });
    m += `Total: ${lines.length} ${lines.length === 1 ? 'product' : 'products'}, ${pieces} ${pieces === 1 ? 'piece' : 'pieces'}`;
    if (lines.every((l) => l.product.price != null)) m += `\nEstimated total: ${rupee(lines.reduce((s, l) => s + l.product.price * l.qty, 0))}`;
    if (name) m += `\n\nName: ${name}`;
    if (phone) m += `\nPhone: ${phone}`;
    if (address) m += `\nAddress: ${address}`;
    if (note) m += `\nNote: ${note}`;
    return m;
  };
  let text = build(true);
  if (text.length > 3000) text = build(false); // keep the WhatsApp link a safe length
  return { text, pieces, url: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}` };
}
