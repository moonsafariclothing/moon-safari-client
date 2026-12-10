import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import { clp, storage } from '../lib/api.js';
import { Bag, Close, Menu, WhatsApp } from './Icons.jsx';
import DesignAgent from './DesignAgent.jsx';
import { FreeShippingBar, PromoHint, Thumb } from './UI.jsx';

function Nav() {
  const { count, setDrawer, bump } = useShop();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <>
      <header className="nav">
        <div className="wrap nav-in">
          <button className="icon-btn menu-btn" aria-label="Menú" onClick={() => setOpen((o) => !o)}>{open ? <Close /> : <Menu />}</button>
          <Link to="/" className="nav-logo" aria-label="Moon Safari, inicio">MOON SAFARI</Link>
          <nav className="nav-links" aria-label="Principal">
            <NavLink to="/tienda" end>Tienda</NavLink>
            <NavLink to="/jockey/the-romantic">The Romantic</NavLink>
            <NavLink to="/jockey/the-outlaw">The Outlaw</NavLink>
            <button className="nav-create" onClick={() => window.dispatchEvent(new Event('ms:designer'))}>Crea el tuyo</button>
            <NavLink to="/seguimiento">Seguimiento</NavLink>
            <NavLink to="/terminos">Envíos y cambios</NavLink>
          </nav>
          <div className="nav-actions">
            <button className="icon-btn" aria-label={`Bolsa, ${count} productos`} onClick={() => setDrawer(true)}>
              <Bag />{count > 0 && <span key={bump} className="badge pop">{count}</span>}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <nav className="mobile-menu" aria-label="Menú móvil">
          <Link to="/tienda">Tienda</Link>
          <Link to="/jockey/the-romantic">The Romantic</Link>
          <Link to="/jockey/the-outlaw">The Outlaw</Link>
          <button className="mobile-create" onClick={() => window.dispatchEvent(new Event('ms:designer'))}>Crea el tuyo</button>
          <Link to="/seguimiento">Seguimiento</Link>
          <Link to="/terminos">Envíos y cambios</Link>
        </nav>
      )}
    </>
  );
}

function CartDrawer() {
  const { drawer, setDrawer, lines, setQty, subtotal, discount, merchandise, products, add } = useShop();
  const nav = useNavigate();
  useEffect(() => {
    if (!drawer) return;
    const k = (e) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [drawer, setDrawer]);
  if (!drawer) return null;
  const inCart = new Set(lines.map((l) => l.id));
  const ups = products.filter((p) => !inCart.has(p.id) && !p.soldOut).slice(0, 2);
  const go = (path) => { setDrawer(false); nav(path); };
  return (
    <>
      <div className="scrim" onClick={() => setDrawer(false)} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Tu bolsa">
        <div className="drawer-head">
          <h2 className="h3">Tu bolsa</h2>
          <button className="icon-btn" aria-label="Cerrar" onClick={() => setDrawer(false)}><Close /></button>
        </div>
        <div className="drawer-body">
          {lines.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <p className="lead">Tu bolsa está vacía.</p>
              <button className="btn btn-dark" style={{ marginTop: 20 }} onClick={() => go('/tienda')}>Ver la colección</button>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gap: 10, margin: '14px 0 4px' }}><FreeShippingBar /><PromoHint /></div>
              {lines.map((l) => (
                <div className="line" key={l.id}>
                  <Thumb item={l} />
                  <div>
                    <div className="line-name">{l.name}</div>
                    <div className="small muted">{l.color}</div>
                    <div className="qty" aria-label="Cantidad">
                      <button onClick={() => setQty(l.id, l.qty - 1)} aria-label="Quitar uno">−</button>
                      <span>{l.qty}</span>
                      <button onClick={() => setQty(l.id, l.qty + 1)} aria-label="Agregar uno">+</button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <b>{clp(l.price * l.qty)}</b>
                    <button className="remove" onClick={() => setQty(l.id, 0)}>Eliminar</button>
                  </div>
                </div>
              ))}
              {ups.length > 0 && (
                <div className="upsell">
                  <h4>Completa tu look</h4>
                  <div className="upsell-row">
                    {ups.map((p) => (
                      <button key={p.id} className="mini" onClick={() => add(p, 1, false)}>
                        <img src={p.images[0]} alt="" />
                        <div><b>{p.name}</b>{clp(p.price)} · <u>Agregar</u></div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        {lines.length > 0 && (
          <div className="drawer-foot">
            <div className="totals">
              <div className="row"><span>Subtotal</span><span>{clp(subtotal)}</span></div>
              {discount > 0 && <div className="row disc"><span>Descuento</span><span>−{clp(discount)}</span></div>}
              <div className="row total"><span>Total</span><span>{clp(merchandise)}</span></div>
              <span className="small muted">El despacho se calcula en el siguiente paso.</span>
            </div>
            <button className="btn btn-dark btn-lg btn-block" onClick={() => go('/checkout')}>Ir a pagar</button>
            <button className="link" style={{ justifySelf: 'center' }} onClick={() => go('/bolsa')}>Ver bolsa completa</button>
          </div>
        )}
      </aside>
    </>
  );
}

function Footer() {
  const { config } = useShop();
  const s = config?.store || {};
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="brand-word">Moon Safari</div>
            <p style={{ maxWidth: 320, marginTop: 10 }}>{s.slogan || 'Stay Wild. Love Deeply.'} Jockeys con bordado en relieve y terminación tipo gamuza.</p>
          </div>
          <div><h4>Comprar</h4><ul><li><Link to="/tienda">Toda la colección</Link></li><li><Link to="/bolsa">Mi bolsa</Link></li><li><Link to="/seguimiento">Seguir mi pedido</Link></li></ul></div>
          <div><h4>Ayuda</h4><ul><li><Link to="/terminos">Envíos, cambios y devoluciones</Link></li>{s.whatsapp && <li><a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a></li>}{s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}</ul></div>
          <div><h4>Legal</h4><ul><li><Link to="/privacidad">Política de privacidad</Link></li><li><Link to="/derechos">Ejercer mis derechos</Link></li><li><button onClick={() => window.dispatchEvent(new Event('ms:cookies'))}>Preferencias de cookies</button></li></ul></div>
        </div>
        <div className="footer-bottom">
          <span>Copyright © {new Date().getFullYear()} Moon Safari. Todos los derechos reservados.</span>
          <span>Pago seguro: Webpay · Mercado Pago · Flow · Transferencia</span>
        </div>
        <a className="made-by" href="https://rids.cl" target="_blank" rel="noopener" aria-label="Sitio creado por RIDS, soluciones tecnológicas e informáticas (abre rids.cl)">
          <span>Sitio creado por</span>
          <img src="/img/rids-logo.webp" alt="RIDS" width="96" height="33" loading="lazy" />
        </a>
      </div>
    </footer>
  );
}

function CookieBanner() {
  const [show, setShow] = useState(() => !storage.get('ms_cookies', null));
  const [cfg, setCfg] = useState(false);
  useEffect(() => { const h = () => { setShow(true); setCfg(true); }; window.addEventListener('ms:cookies', h); return () => window.removeEventListener('ms:cookies', h); }, []);
  if (!show) return null;
  const save = (analytics) => { storage.set('ms_cookies', { essential: true, analytics, at: new Date().toISOString(), version: 1 }); setShow(false); };
  return (
    <div className="cookie" role="dialog" aria-label="Preferencias de cookies">
      <p>Usamos almacenamiento esencial para que tu bolsa y tu compra funcionen. Las cookies de medición son opcionales y solo se activan si las aceptas. <Link to="/privacidad">Más información</Link></p>
      {cfg && <label className="check" style={{ marginBottom: 12 }}><input type="checkbox" checked disabled /> Esenciales (siempre activas)</label>}
      <div className="row">
        <button className="btn btn-ghost" onClick={() => save(false)}>Rechazar</button>
        {!cfg && <button className="btn btn-ghost" onClick={() => setCfg(true)}>Configurar</button>}
        <button className="btn btn-dark" onClick={() => save(true)}>Aceptar</button>
      </div>
    </div>
  );
}

export default function Layout() {
  const { config, toast } = useShop();
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  const sticky = loc.pathname.startsWith('/jockey/');
  const wa = config?.store?.whatsapp;
  return (
    <div className={sticky ? 'has-sticky' : ''}>
      {config?.announcement && <div className="announce">{config.announcement}{config.promo?.enabled && <> · <b>{config.promo.label}</b></>}</div>}
      <Nav />
      <main id="contenido"><Outlet /></main>
      <Footer />
      <CartDrawer />
      {wa && <a className="wa" href={`https://wa.me/${wa}?text=${encodeURIComponent('Hola Moon Safari, quiero consultar por un jockey')}`} target="_blank" rel="noreferrer" aria-label="Escríbenos por WhatsApp"><WhatsApp /></a>}
      <DesignAgent />
      <CookieBanner />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
