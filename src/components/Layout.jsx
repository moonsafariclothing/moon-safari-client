import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext.jsx';
import { clp, storage } from '../lib/api.js';
import { Bag, Close, Menu, WhatsApp } from './Icons.jsx';
import DesignAgent from './DesignAgent.jsx';
import { FreeShippingBar, PromoHint, Thumb } from './UI.jsx';

function LangToggle() {
  const { i18n } = useTranslation();
  const isEn = i18n.language?.startsWith('en');
  return (
    <button
      className="icon-btn lang-btn"
      onClick={() => i18n.changeLanguage(isEn ? 'es' : 'en')}
      aria-label={isEn ? 'Cambiar a español' : 'Switch to English'}
      title={isEn ? 'Cambiar a español' : 'Switch to English'}
    >
      {isEn ? 'EN' : 'ES'}
    </button>
  );
}

function CollectionDropdown() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  // Cierre con un pequeño retardo: así el mouse puede bajar al menú sin que desaparezca
  const closeT = useRef(null);
  const show = () => { clearTimeout(closeT.current); setOpen(true); };
  const hide = () => { clearTimeout(closeT.current); closeT.current = setTimeout(() => setOpen(false), 250); };
  useEffect(() => () => clearTimeout(closeT.current), []);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!e.target.closest?.('.nav-dropdown')) setOpen(false); };
    document.addEventListener('pointerdown', away); return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  return (
    <div className="nav-dropdown" onMouseEnter={show} onMouseLeave={hide}>
      <button className="nav-dropdown-btn" aria-haspopup="true" aria-expanded={open} onClick={show}>{t('nav.findYourSpirit')} <span className="nav-chevron">▾</span></button>
      {open && (
        <div className="nav-dropdown-menu">
          {/* Por ahora solo The Collections; los animales (COLLECTIONS en config/custom.js) se mostrarán aquí cuando haya más de uno */}
          <NavLink to="/tienda" onClick={() => setOpen(false)}>{t('nav.collections')}</NavLink>
        </div>
      )}
    </div>
  );
}

function Nav() {
  const { count, setDrawer, bump } = useShop();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <>
      <header className="nav">
        <div className="wrap nav-in">
          <button className="icon-btn menu-btn" aria-label={t('nav.menu')} onClick={() => setOpen((o) => !o)}>{open ? <Close /> : <Menu />}</button>
          <Link to="/" className="nav-logo" aria-label="Moon Safari, inicio">MOON SAFARI</Link>
          <nav className="nav-links" aria-label="Principal">
            <CollectionDropdown />
            <NavLink to="/spirit">{t('nav.ourSpirit')}</NavLink>
            <NavLink to="/join">{t('nav.joinSafari')}</NavLink>
            <button className="nav-create" onClick={() => window.dispatchEvent(new Event('ms:designer'))}>{t('nav.createYours')}</button>
            <NavLink to="/seguimiento">{t('nav.trackOrder')}</NavLink>
          </nav>
          <div className="nav-actions">
            <LangToggle />
            <button className="icon-btn" aria-label={t('nav.bagLabel', { count })} onClick={() => setDrawer(true)}>
              <Bag />{count > 0 && <span key={bump} className="badge pop">{count}</span>}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <nav className="mobile-menu" aria-label={t('nav.menu')}>
          <span className="mobile-group">{t('nav.findYourSpirit')}</span>
          <Link className="mobile-sub" to="/tienda">{t('nav.collections')}</Link>
          <Link to="/spirit" onClick={() => setOpen(false)}>{t('nav.ourSpirit')}</Link>
          <Link to="/join" onClick={() => setOpen(false)}>{t('nav.joinSafari')}</Link>
          <button className="mobile-create" onClick={() => { setOpen(false); window.dispatchEvent(new Event('ms:designer')); }}>{t('nav.createYours')}</button>
          <Link to="/seguimiento">{t('nav.trackOrder')}</Link>
          <LangToggle />
        </nav>
      )}
    </>
  );
}

function CartDrawer() {
  const { drawer, setDrawer, lines, setQty, subtotal, discount, merchandise, products, add } = useShop();
  const { t } = useTranslation();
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
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={t('cart.title')}>
        <div className="drawer-head">
          <h2 className="h3">{t('cart.title')}</h2>
          <button className="icon-btn" aria-label={t('cart.close')} onClick={() => setDrawer(false)}><Close /></button>
        </div>
        <div className="drawer-body">
          {lines.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <p className="lead">{t('cart.empty')}</p>
              <button className="btn btn-dark" style={{ marginTop: 20 }} onClick={() => go('/tienda')}>{t('cart.viewCollection')}</button>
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
                    <div className="qty" aria-label={t('bag.removeOne')}>
                      <button onClick={() => setQty(l.id, l.qty - 1)} aria-label={t('cart.removeOne')}>−</button>
                      <span>{l.qty}</span>
                      <button onClick={() => setQty(l.id, l.qty + 1)} aria-label={t('cart.addOne')}>+</button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <b>{clp(l.price * l.qty)}</b>
                    <button className="remove" onClick={() => setQty(l.id, 0)}>{t('cart.remove')}</button>
                  </div>
                </div>
              ))}
              {ups.length > 0 && (
                <div className="upsell">
                  <h4>{t('cart.completeYourLook')}</h4>
                  <div className="upsell-row">
                    {ups.map((p) => (
                      <button key={p.id} className="mini" onClick={() => add(p, 1, false)}>
                        <img src={p.images[0]} alt="" />
                        <div><b>{p.name}</b>{clp(p.price)} · <u>{t('cart.add')}</u></div>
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
              <div className="row"><span>{t('cart.subtotal')}</span><span>{clp(subtotal)}</span></div>
              {discount > 0 && <div className="row disc"><span>{t('cart.discount')}</span><span>−{clp(discount)}</span></div>}
              <div className="row total"><span>{t('cart.total')}</span><span>{clp(merchandise)}</span></div>
              <span className="small muted">{t('cart.shippingNote')}</span>
            </div>
            <button className="btn btn-dark btn-lg btn-block" onClick={() => go('/checkout')}>{t('cart.checkout')}</button>
            <button className="link" style={{ justifySelf: 'center' }} onClick={() => go('/bolsa')}>{t('cart.viewBag')}</button>
          </div>
        )}
      </aside>
    </>
  );
}

function Footer() {
  const { config } = useShop();
  const { t } = useTranslation();
  const s = config?.store || {};
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <div className="brand-word">Moon Safari</div>
            <p style={{ maxWidth: 320, marginTop: 10 }}>{s.slogan || 'Stay Wild. Love Deeply.'} {t('footer.tagline')}</p>
          </div>
          <div><h4>{t('footer.shop')}</h4><ul><li><Link to="/tienda">{t('footer.collection')}</Link></li><li><Link to="/bolsa">{t('footer.myBag')}</Link></li><li><Link to="/seguimiento">{t('footer.trackMyOrder')}</Link></li></ul></div>
          <div><h4>{t('footer.help')}</h4><ul><li><Link to="/terminos">{t('footer.shippingReturns')}</Link></li>{s.whatsapp && <li><a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a></li>}{s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}</ul></div>
          <div><h4>{t('footer.legal')}</h4><ul><li><Link to="/privacidad">{t('footer.privacy')}</Link></li><li><Link to="/derechos">{t('footer.rights')}</Link></li><li><button onClick={() => window.dispatchEvent(new Event('ms:cookies'))}>{t('footer.cookieSettings')}</button></li></ul></div>
        </div>
        <div className="footer-bottom">
          <span>{t('footer.copyright', { year: new Date().getFullYear() })}</span>
          <span>{t('footer.securePayment')}</span>
        </div>
        <a className="made-by" href="https://rids.cl" target="_blank" rel="noopener" aria-label="Sitio creado por RIDS, soluciones tecnológicas e informáticas (abre rids.cl)">
          <span>{t('footer.madeBy')}</span>
          <img src="/img/rids-logo.webp" alt="RIDS" width="96" height="33" loading="lazy" />
        </a>
      </div>
    </footer>
  );
}

function CookieBanner() {
  const { t } = useTranslation();
  const [show, setShow] = useState(() => !storage.get('ms_cookies', null));
  const [cfg, setCfg] = useState(false);
  useEffect(() => { const h = () => { setShow(true); setCfg(true); }; window.addEventListener('ms:cookies', h); return () => window.removeEventListener('ms:cookies', h); }, []);
  if (!show) return null;
  const save = (analytics) => { storage.set('ms_cookies', { essential: true, analytics, at: new Date().toISOString(), version: 1 }); setShow(false); };
  return (
    <div className="cookie" role="dialog" aria-label={t('cookies.dialogLabel')}>
      <p>{t('cookies.body')} <Link to="/privacidad">{t('cookies.moreInfo')}</Link></p>
      {cfg && <label className="check" style={{ marginBottom: 12 }}><input type="checkbox" checked disabled /> {t('cookies.essential')}</label>}
      <div className="row">
        <button className="btn btn-ghost" onClick={() => save(false)}>{t('cookies.decline')}</button>
        {!cfg && <button className="btn btn-ghost" onClick={() => setCfg(true)}>{t('cookies.configure')}</button>}
        <button className="btn btn-dark" onClick={() => save(true)}>{t('cookies.accept')}</button>
      </div>
    </div>
  );
}

function FloatingCart() {
  const { count, setDrawer, bump } = useShop();
  const { t } = useTranslation();
  const nav = useNavigate();
  if (count === 0) {
    return (
      <button className="float-cart float-cart-empty" onClick={() => nav('/tienda')} aria-label={t('nav.collections')}>
        <Bag />
      </button>
    );
  }
  return (
    <button className="float-cart" onClick={() => setDrawer(true)} aria-label={t('nav.bagLabel', { count })}>
      <Bag />
      <span key={bump} className="float-cart-badge pop">{count}</span>
    </button>
  );
}

export default function Layout() {
  const { config, toast } = useShop();
  const { t } = useTranslation();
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
      <FloatingCart />
      {wa && <a className="wa" href={`https://wa.me/${wa}?text=${encodeURIComponent(t('wa'))}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsApp /></a>}
      <DesignAgent />
      <CookieBanner />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
