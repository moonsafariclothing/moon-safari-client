import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, storage } from '../lib/api.js';
import { describe, designKey } from '../config/custom.js';

const Ctx = createContext(null);
export const useShop = () => useContext(Ctx);

export function ShopProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState(() => storage.get('ms_cart', []));
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState('');
  const [bump, setBump] = useState(0);

  const refresh = useCallback(() => Promise.all([api('/config'), api('/products')])
    .then(([c, p]) => { setConfig(c); setProducts(p); })
    .catch(() => setToast('No pudimos cargar la tienda. Revisa tu conexión.'))
    .finally(() => setLoading(false)), []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { storage.set('ms_cart', cart); }, [cart]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t); }, [toast]);

  // Quita del carrito productos que ya no existen y ajusta cantidades.
  const lines = useMemo(() => cart.map((c) => {
    if (c.custom) {
      if (!config?.custom) return null;
      return { id: c.id, custom: c.custom, qty: c.qty, name: config.custom.label || 'Jockey personalizado', color: describe(c.custom), price: config.custom.price, images: [], slug: null };
    }
    const p = products.find((x) => x.id === c.id);
    return p ? { ...p, qty: c.qty } : null;
  }).filter(Boolean), [cart, products, config]);

  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const promo = config?.promo;
  const discount = promo?.enabled && count >= promo.minQty ? Math.round((subtotal * promo.percent) / 100) : 0;
  const merchandise = subtotal - discount;

  const add = (p, qty = 1, open = true) => {
    if (p.soldOut) return;
    setCart((c) => {
      const i = c.findIndex((x) => x.id === p.id);
      if (i >= 0) { const n = [...c]; n[i] = { ...n[i], qty: Math.min(20, n[i].qty + qty) }; return n; }
      return [...c, { id: p.id, qty }];
    });
    setBump((b) => b + 1);
    if (open) setDrawer(true); else setToast(`${p.name} agregado a tu bolsa`);
  };
  const addCustom = (design, qty = 1) => {
    const id = designKey(design);
    setCart((c) => {
      const i = c.findIndex((x) => x.id === id);
      if (i >= 0) { const n = [...c]; n[i] = { ...n[i], qty: Math.min(20, n[i].qty + qty) }; return n; }
      return [...c, { id, custom: { ...design }, qty }];
    });
    setBump((b) => b + 1);
    setDrawer(true);
  };
  const setQty = (id, qty) => setCart((c) => (qty <= 0 ? c.filter((x) => x.id !== id) : c.map((x) => (x.id === id ? { ...x, qty: Math.min(20, qty) } : x))));
  const clear = () => setCart([]);

  const value = { config, products, loading, refresh, lines, count, subtotal, discount, merchandise, add, addCustom, setQty, clear, drawer, setDrawer, toast, setToast, bump };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
