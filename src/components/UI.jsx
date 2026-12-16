import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext.jsx';
import { clp } from '../lib/api.js';
import { useEffect as useEff, useState as useSt } from 'react';

const COLOR_EN = { 'Negro': 'Black', 'Café': 'Brown', 'Beige arena': 'Sand beige', 'Verde oliva': 'Olive green', 'Mostaza': 'Mustard', 'Crema': 'Cream', 'Rosa': 'Pink', 'Blanco': 'White', 'Marino': 'Navy' };
const TAGLINE_EN = {
  'Ama sin miedo.': 'Love without fear.',
  'Conoce tu valor.': 'Know your worth.',
  'El estilo no se fuerza, nace contigo.': 'Style isn\u2019t forced. It comes naturally.',
  'Nacido para destacar, no para encajar.': 'Born to stand out, not to fit in.',
  'La ciudad es tu territorio.': 'The city is your territory.',
  'Elegancia con alma rebelde.': 'Elegance with a rebellious soul.',
  'Más allá de lo visible.': 'Beyond what meets the eye.',
  'Sigue tu propio camino.': 'Follow your own path.',
  'Nunca sigas a la multitud.': 'Never follow the crowd.',
  'Domina tu territorio.': 'Own your territory.',
  'No necesitas llamar la atención cuando tienes actitud.': 'You don\'t need to stand out when you have attitude.',
  'No naciste para encajar. Naciste para reinar.': 'You weren\'t born to fit in. You were born to reign.',
  'Mira más allá de lo evidente.': 'Look beyond the obvious.',
  'Nacido para ser libre.': 'Born to be free.',
  'No sigas a la multitud. Sigue tus instintos.': 'Don\'t follow the crowd. Follow your instincts.',
  'La suerte se construye.': 'Luck is built.',
  'Pasa desapercibido. Deja huella.': 'Go unnoticed. Leave a mark.',
};
const translateColor = (color, lang) => lang?.startsWith('en') ? (COLOR_EN[color] ?? color) : color;
const translateTagline = (tagline, lang) => lang?.startsWith('en') ? (TAGLINE_EN[tagline] ?? tagline) : tagline;
import CapSVG from './CapSVG.jsx';
import { customDesign } from '../three/designs.js';

/** Aparece suavemente al entrar en pantalla. */
export function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${on ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>{children}</Tag>;
}

export function Price({ p }) {
  return <span className="price">{clp(p.price)}{p.compareAt > p.price && <s>{clp(p.compareAt)}</s>}</span>;
}

export function ProductCard({ p }) {
  const { add } = useShop();
  const { t, i18n } = useTranslation();
  const tag = p.soldOut ? '' : p.lowStock ? t('card.lowStock', { n: p.lowStock }) : p.featured ? t('card.bestSeller') : t('card.new');
  const colorLabel = translateColor(p.color, i18n.language);
  return (
    <article className="card">
      <Link to={`/jockey/${p.slug}`} className="card-media" aria-label={p.name}>
        <img src={p.images[0]} alt={`Jockey ${p.name} ${p.color}`} loading="lazy" />
        {p.images[1] && <img className="alt" src={p.images[1]} alt="" loading="lazy" />}
        {p.soldOut && <span className="chip-sold">{t('card.soldOut')}</span>}
      </Link>
      <div className="card-body">
        <span className="card-tag">{tag}</span>
        <Link to={`/jockey/${p.slug}`} className="card-name">{p.name}</Link>
        <span className="card-sub"><i className="swatch" style={{ background: p.colorHex }} />{colorLabel} · {translateTagline(p.tagline, i18n.language)}</span>
        <div className="card-foot">
          <Price p={p} />
          <button className="btn btn-dark quick" onClick={() => add(p)} disabled={p.soldOut}>{p.soldOut ? t('card.soldOut') : t('card.add')}</button>
        </div>
      </div>
    </article>
  );
}

export function FreeShippingBar() {
  const { config, merchandise } = useShop();
  const t = config?.shipping?.freeThreshold || 0;
  if (!t) return null;
  const missing = Math.max(0, t - merchandise);
  const pct = Math.min(100, (merchandise / t) * 100);
  return (
    <div className="free-bar" role="status">
      {missing > 0 ? <>Te faltan <b>{clp(missing)}</b> para tener <b>envío gratis</b>.</> : <><b>¡Felicitaciones!</b> Tu pedido tiene envío gratis.</>}
      <div className="track"><div className="fill" style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export function PromoHint() {
  const { config, count } = useShop();
  const p = config?.promo;
  if (!p?.enabled) return null;
  if (count >= p.minQty) return <div className="alert ok small">Descuento de {p.percent}% aplicado por llevar {p.minQty} o más.</div>;
  const left = p.minQty - count;
  return <div className="alert info small">Agrega {left} jockey{left > 1 ? 's' : ''} más y obtén <b>{p.percent}% de descuento</b> en tu compra.</div>;
}

/** Miniatura de un producto o de un jockey personalizado. */
export function Thumb({ item, size = 76 }) {
  const [src, setSrc] = useSt(null);
  useEff(() => {
    if (!item.custom) return;
    let on = true;
    import('../three/snapshot.js').then(({ snapshot }) => snapshot(customDesign(item.custom))).then((u) => { if (on) setSrc(u); });
    return () => { on = false; };
  }, [item.custom && JSON.stringify(item.custom)]); // eslint-disable-line react-hooks/exhaustive-deps
  if (item.custom) return <span className="thumb-custom" style={{ width: size, height: size }}>{src ? <img src={src} alt="" /> : <CapSVG design={item.custom} />}</span>;
  return <img src={item.image || item.images?.[0]} alt="" style={{ width: size, height: size }} />;
}
