import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const MAX_COMPARE = 4;
const KEY = 'kanz-compare';
const Ctx = createContext(null);

export function CompareProvider({ children }) {
  const [keys, setKeys] = useState(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.slice(0, MAX_COMPARE) : []; } catch { return []; }
  });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(keys)); } catch { /* storage unavailable */ } }, [keys]);
  const toggle = useCallback((k) => setKeys((c) => (c.includes(k) ? c.filter((x) => x !== k) : c.length >= MAX_COMPARE ? c : [...c, k])), []);
  const remove = useCallback((k) => setKeys((c) => c.filter((x) => x !== k)), []);
  const clear = useCallback(() => setKeys([]), []);
  const value = useMemo(() => ({ keys, has: (k) => keys.includes(k), toggle, remove, clear, full: keys.length >= MAX_COMPARE, count: keys.length, max: MAX_COMPARE }), [keys, toggle, remove, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCompare = () => useContext(Ctx);
