import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './auth';

const CART_KEY = 'kanz-cart';
const WISH_KEY = 'kanz-wishlist';
const MAX_QTY = 99;
const Ctx = createContext(null);

const read = (key) => { try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage unavailable */ } };

// Cart = [{key, qty}], wishlist = [key]. Guests: saved in this browser. Logged-in customers: also saved to their account.
export function ShopProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(() => read(CART_KEY).filter((l) => l && l.key && l.qty > 0));
  const [wish, setWish] = useState(() => read(WISH_KEY).filter((k) => typeof k === 'string'));
  const cartRef = useRef(cart); const wishRef = useRef(wish);
  const userRef = useRef(null); userRef.current = user;
  const prevUser = useRef(null);

  const applyCart = useCallback((next) => { cartRef.current = next; setCart(next); write(CART_KEY, next); }, []);
  const applyWish = useCallback((next) => { wishRef.current = next; setWish(next); write(WISH_KEY, next); }, []);

  // --- account sync ---------------------------------------------------------
  useEffect(() => {
    if (!supabase) return;
    if (!user) {
      if (prevUser.current) { applyCart([]); applyWish([]); } // signed out: don't leave the account's data on this device
      prevUser.current = null;
      return;
    }
    prevUser.current = user.id;
    let live = true;
    (async () => {
      const [c, w] = await Promise.all([
        supabase.from('customer_cart').select('product_key,qty').eq('user_id', user.id),
        supabase.from('customer_wishlist').select('product_key').eq('user_id', user.id),
      ]);
      if (!live || c.error || w.error) return; // tables not created yet: keep working locally
      const qty = new Map((c.data || []).map((r) => [r.product_key, r.qty]));
      const remote = new Map(qty);
      cartRef.current.forEach((l) => qty.set(l.key, Math.min(MAX_QTY, Math.max(qty.get(l.key) || 0, l.qty))));
      const mergedCart = [...qty].map(([key, q]) => ({ key, qty: q }));
      const wishSet = new Set([...(w.data || []).map((r) => r.product_key), ...wishRef.current]);
      const remoteWish = new Set((w.data || []).map((r) => r.product_key));
      applyCart(mergedCart); applyWish([...wishSet]);
      const upCart = mergedCart.filter((l) => remote.get(l.key) !== l.qty).map((l) => ({ user_id: user.id, product_key: l.key, qty: l.qty }));
      const upWish = [...wishSet].filter((k) => !remoteWish.has(k)).map((k) => ({ user_id: user.id, product_key: k }));
      if (upCart.length) await supabase.from('customer_cart').upsert(upCart);
      if (upWish.length) await supabase.from('customer_wishlist').upsert(upWish);
    })();
    return () => { live = false; };
  }, [user?.id, applyCart, applyWish]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveCartRow = (key, qty) => {
    const u = userRef.current; if (!u || !supabase) return;
    const q = qty > 0
      ? supabase.from('customer_cart').upsert({ user_id: u.id, product_key: key, qty, updated_at: new Date().toISOString() })
      : supabase.from('customer_cart').delete().eq('user_id', u.id).eq('product_key', key);
    q.then(() => {});
  };
  const saveWishRow = (key, on) => {
    const u = userRef.current; if (!u || !supabase) return;
    const q = on
      ? supabase.from('customer_wishlist').upsert({ user_id: u.id, product_key: key })
      : supabase.from('customer_wishlist').delete().eq('user_id', u.id).eq('product_key', key);
    q.then(() => {});
  };

  // --- cart -------------------------------------------------------------------
  const setQty = useCallback((key, qty) => {
    const q = Math.max(0, Math.min(MAX_QTY, Math.floor(Number(qty) || 0)));
    const cur = cartRef.current;
    const next = q === 0 ? cur.filter((l) => l.key !== key) : cur.some((l) => l.key === key) ? cur.map((l) => (l.key === key ? { ...l, qty: q } : l)) : [...cur, { key, qty: q }];
    applyCart(next); saveCartRow(key, q);
  }, [applyCart]); // eslint-disable-line react-hooks/exhaustive-deps
  const qtyOf = useCallback((key) => cart.find((l) => l.key === key)?.qty || 0, [cart]);
  const addToCart = useCallback((key, n = 1) => setQty(key, (cartRef.current.find((l) => l.key === key)?.qty || 0) + n), [setQty]);
  const removeFromCart = useCallback((key) => setQty(key, 0), [setQty]);
  const clearCart = useCallback(() => {
    const keys = cartRef.current.map((l) => l.key);
    applyCart([]);
    const u = userRef.current;
    if (u && supabase && keys.length) supabase.from('customer_cart').delete().eq('user_id', u.id).then(() => {});
  }, [applyCart]);

  // --- wishlist ---------------------------------------------------------------
  const inWish = useCallback((key) => wish.includes(key), [wish]);
  const toggleWish = useCallback((key) => {
    const on = !wishRef.current.includes(key);
    applyWish(on ? [...wishRef.current, key] : wishRef.current.filter((k) => k !== key));
    saveWishRow(key, on);
  }, [applyWish]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo(() => ({
    cart, wish, qtyOf, setQty, addToCart, removeFromCart, clearCart, inWish, toggleWish,
    cartCount: cart.reduce((n, l) => n + l.qty, 0), wishCount: wish.length, maxQty: MAX_QTY,
  }), [cart, wish, qtyOf, setQty, addToCart, removeFromCart, clearCart, inWish, toggleWish]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useShop = () => useContext(Ctx);
