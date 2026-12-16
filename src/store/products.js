import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { IMG } from '../storefrontAssets';

const CATS = ["All", "Hand-Painted", "Carved Wood", "Faith & Seasonal", "Organisers", "Home & Gifts"];
const P = [
  ["Hand-Painted Wooden Box", "Hand-Painted", "Colourful floral box for keepsakes, jewellery and gifting", "box"],
  ["Hand-Painted Serving Tray", "Hand-Painted", "Painted tray for coffee tables, dressing tables and entertaining", "tray"],
  ["Wooden Compartment Storage Box", "Carved Wood", "Compartment box for tea, accessories and keepsakes", "tea"],
  ["Hand-Painted Candle Holders", "Hand-Painted", "Tabletop and shelf decoration", "candle"],
  ["Decorative Hand-Painted Plates", "Hand-Painted", "Floral plates for decorative wall displays", "plates"],
  ["Carved Wooden Tissue Box Cover", "Carved Wood", "A useful tabletop accessory", "tissue"],
  ["Carved Wooden Photo Frame", "Carved Wood", "Family photos and gifting", "frame"],
  ["Decorative Wooden Table Lamp", "Carved Wood", "For living rooms and bedrooms", "lamp"],
  ["Carved Wooden Wall Shelf", "Carved Wood", "Display and storage", "shelf"],
  ["Painted Wooden Bowl", "Hand-Painted", "Coffee-table styling and small-item storage", "bowl"],
  ["Hand-Painted Wooden Coaster Set", "Hand-Painted", "Coasters with holder for everyday dining and host gifts", "coasters"],
  ["Wooden Christian Cross", "Faith & Seasonal", "Faith-inspired wall décor and gifts"],
  ["Bible Verse Tabletop Plaque", "Faith & Seasonal", "Faith-inspired shelf décor and gifting"],
  ["Wooden Nativity Set", "Faith & Seasonal", "Christmas display"],
  ["Christmas Ornaments", "Faith & Seasonal", "Seasonal tree decoration"],
  ["Wooden Christmas Sign", "Faith & Seasonal", "Door, wall and entryway decoration"],
  ["Easter Bunny Decoration", "Faith & Seasonal", "Spring and Easter displays"],
  ["Halloween Pumpkin Décor", "Faith & Seasonal", "Seasonal tabletop decoration"],
  ["Thanksgiving Centerpiece", "Faith & Seasonal", "Autumn dining and mantel styling"],
  ["Decorative Heart Ornament", "Faith & Seasonal", "Valentine’s Day, anniversaries and gifts"],
  ["Pen Holder", "Organisers", "Desk décor and stationery storage"],
  ["Desk Organizer", "Organisers", "Home office and study tables"],
  ["Letter Rack", "Organisers", "Entryway organization"],
  ["Jewelry Stand", "Organisers", "Dressing-table organization"],
  ["Ring Dish", "Organisers", "Small gift and accessory holder"],
  ["Napkin Holder", "Organisers", "Everyday dining"],
  ["Decorative Lanterns", "Home & Gifts", "Ambient lighting and seasonal styling"],
  ["Wooden Table Signs", "Home & Gifts", "Everyday home styling"],
  ["Wooden Wall Art", "Home & Gifts", "Botanical, geometric and floral displays"],
  ["Decorative Mirror", "Home & Gifts", "Bedroom and entryway décor"],
  ["Wooden Clock", "Home & Gifts", "Everyday wall decoration"],
  ["Decorative Bookends", "Home & Gifts", "Bookshelves and office décor"],
  ["Plant Stand", "Home & Gifts", "Indoor plant display"],
  ["Incense Holder", "Home & Gifts", "Decorative and functional use"],
  ["Small Decorative Figurines", "Home & Gifts", "Shelves, desks and gifts"],
  ["Personalized Name Plaque", "Home & Gifts", "Housewarming and family gifts"],
  ["Wooden Serving Board", "Home & Gifts", "Kitchen and host gifts"],
];

export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function normalize(row) {
  const seed = P.find((s) => s[0] === row.name);
  const gallery = Array.isArray(row.images) && row.images.length ? row.images : row.image_url ? [row.image_url] : [];
  const images = gallery.length ? gallery : seed && seed[3] && IMG[seed[3]] ? [IMG[seed[3]]] : [];
  return {
    key: row.id || slugify(row.name), name: row.name, category: row.category || 'Home & Gifts',
    description: row.description || '', price: row.price ?? null, images,
    isBestSeller: !!row.is_best_seller, createdAt: row.created_at || null,
  };
}
const seedProducts = () => P.map(([name, category, description]) => normalize({ name, category, description, image_url: null, images: null, price: null }));

let cache = null;
let inflight = null;
async function load() {
  if (!supabase) return { products: seedProducts(), note: '' };
  const full = 'id,name,category,description,image_url,images,price,visible,is_best_seller,created_at';
  const basic = 'id,name,category,description,image_url,price,visible,created_at';
  let { data, error } = await supabase.from('products').select(full).eq('visible', true).order('created_at', { ascending: false });
  if (error) ({ data, error } = await supabase.from('products').select(basic).eq('visible', true).order('created_at', { ascending: false }));
  if (error) return { products: seedProducts(), note: 'Showing our collection preview. Please contact us for the latest availability.' };
  if (!data || !data.length) return { products: seedProducts(), note: '' };
  return { products: data.map(normalize), note: '' };
}

export function useProducts() {
  const [state, setState] = useState(cache || { products: [], loading: true, note: '' });
  useEffect(() => {
    if (cache) return;
    let active = true;
    inflight = inflight || load().then((r) => (cache = { ...r, loading: false }));
    inflight.then((r) => active && setState(r));
    return () => { active = false; };
  }, []);
  return state;
}

// [{name,count}] for categories that actually have products, in a stable order.
export function categoriesOf(products) {
  const counts = new Map();
  products.forEach((p) => counts.set(p.category, (counts.get(p.category) || 0) + 1));
  const order = CATS.slice(1);
  const names = [...order.filter((c) => counts.has(c)), ...[...counts.keys()].filter((c) => !order.includes(c))];
  return names.map((name) => ({ name, count: counts.get(name) }));
}
