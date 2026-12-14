import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
const COLOR_EN = { 'Negro': 'Black', 'Café': 'Brown', 'Beige arena': 'Sand beige', 'Verde oliva': 'Olive green', 'Mostaza': 'Mustard', 'Crema': 'Cream', 'Rosa': 'Pink', 'Blanco': 'White', 'Marino': 'Navy' };
const translateColor = (color, lang) => lang?.startsWith('en') ? (COLOR_EN[color] ?? color) : color;
import { useShop } from '../context/ShopContext.jsx';
import { clp } from '../lib/api.js';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ───────── Perchero 3D: jockeys 3D colgando de un aro que gira ───────── */
const Rack3D = lazy(() => import('../three/Rack3D.jsx'));
export function Rack({ products }) {
  const nav = useNavigate();
  const { add } = useShop();
  const { t, i18n } = useTranslation();
  const [fp, setFp] = useState(null);
  const [cmd, setCmd] = useState(null);
  return (
    <section className="rack-sec" aria-label={t('rack.label')}>
      <div className="rack-head">
        <p className="eyebrow">{t('rack.eyebrow')}</p>
        <h2 className="h1">{t('rack.title')}<br /><span>{t('rack.sub')}</span></h2>
      </div>
      <div className="rack-stage3d">
        <Suspense fallback={<div className="cap3d-loading">{t('rack.loading')}</div>}>
          <Rack3D products={products.filter((p) => !p.variantOf)} onFront={setFp} onOpen={(p) => nav(`/jockey/${p.slug}`)} command={cmd} />
        </Suspense>
      </div>
      {fp && (
        <div className="rack-info" aria-live="polite">
          <b>{fp.name}</b><span>{translateColor(fp.color, i18n.language)} · {clp(fp.price)}</span>
          <div className="cta-row" style={{ marginTop: 14 }}>
            <button className="btn btn-light" onClick={() => add(fp)} disabled={fp.soldOut}>{fp.soldOut ? t('home.soldOut') : t('rack.addToBag')}</button>
            <Link className="link" to={`/jockey/${fp.slug}`} style={{ color: '#f5f5f7' }}>{t('rack.viewDetails')}</Link>
          </div>
          <div className="rack-nav">
            <button onClick={() => setCmd({ dir: -1, t: Date.now() })} aria-label={t('rack.prev')}>‹</button>
            <span>{t('rack.hint')}</span>
            <button onClick={() => setCmd({ dir: 1, t: Date.now() })} aria-label={t('rack.next')}>›</button>
          </div>
        </div>
      )}
    </section>
  );
}

/* ───────── Probador: ocho looks en fila ───────── */
export function Looks({ looks, products }) {
  const { add } = useShop();
  const [open, setOpen] = useState(0);
  const list = (looks || []).map((l) => ({ ...l, p: products.find((x) => x.slug === l.slug) })).filter((l) => l.p).slice(0, 8);
  if (!list.length) return null;
  return (
    <section className="looks-sec" aria-label="Probador de looks">
      <div className="wrap looks-head">
        <p className="eyebrow">El probador</p>
        <h2 className="h1">Ocho looks.<br /><span>Un solo instinto.</span></h2>
      </div>
      <div className="looks-row" role="list">
        {list.map((l, i) => (
          <article key={i} role="listitem" className={`look ${open === i ? 'open' : ''}`}
            onMouseEnter={() => setOpen(i)} onFocus={() => setOpen(i)} onClick={() => setOpen(i)} tabIndex={0}>
            <img src={l.image} alt={`Look ${i + 1}: ${l.p.name}`} loading="lazy" />
            <div className="look-shade" />
            <span className="look-num">{String(i + 1).padStart(2, '0')}</span>
            <div className="look-info">
              <span className="look-title">{l.title || `Look ${i + 1}`}</span>
              <b>{l.p.name}</b>
              <span className="look-sub"><i className="swatch" style={{ background: l.p.colorHex }} />{l.p.color} · {clp(l.p.price)}</span>
              <div className="look-cta">
                <button className="btn btn-light quick" onClick={(e) => { e.stopPropagation(); add(l.p); }} disabled={l.p.soldOut}>Lo quiero</button>
                <Link className="link" to={`/jockey/${l.p.slug}`} onClick={(e) => e.stopPropagation()}>Ver jockey</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ───────── Lente de vidrio: al mover el lente, cambia la foto ───────── */
export function GlassLens({ products }) {
  const list = products.filter((p) => p.lens);
  const [sel, setSel] = useState(0);
  const box = useRef(null);
  const [pos, setPos] = useState({ x: 0.5, y: 0.42 });
  const [active, setActive] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const drag = useRef(false);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); return () => ro.disconnect();
  }, [list.length]);

  // Movimiento suave automático mientras nadie lo toca.
  useEffect(() => {
    if (active || reduced()) return;
    let raf; const t0 = performance.now();
    const loop = (now) => { const k = (now - t0) / 2600; setPos({ x: 0.5 + Math.sin(k) * 0.22, y: 0.42 + Math.sin(k * 1.7) * 0.12 }); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  if (!list.length) return null;
  const p = list[sel];
  const L = Math.max(150, Math.min(280, size.w * 0.36));
  const at = (e) => { const r = box.current.getBoundingClientRect(); setPos({ x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }); };
  const px = pos.x * size.w, py = pos.y * size.h;

  return (
    <section className="glass-sec" aria-label="Lente de vidrio">
      <div className="glass-grid wrap">
        <div className="glass-copy">
          <p className="eyebrow">A través del vidrio</p>
          <h2 className="h1">Pasa el lente.<br /><span>Mira cómo se lleva.</span></h2>
          <p className="lead">Mueve el lente sobre el jockey y descubre el mismo modelo puesto, en la calle o en el campo.</p>
          <div className="glass-tabs" role="tablist">
            {list.map((x, i) => (
              <button key={x.id} role="tab" aria-selected={i === sel} className={`chip ${i === sel ? 'on' : ''}`} onClick={() => setSel(i)}>
                <i className="swatch" style={{ background: x.colorHex, margin: 0 }} />{x.name}
              </button>
            ))}
          </div>
          <Link className="btn btn-dark" to={`/jockey/${p.slug}`} style={{ marginTop: 22 }}>Ver {p.name}</Link>
        </div>
        <div ref={box} className="glass-box"
          onPointerEnter={() => setActive(true)} onPointerLeave={() => { if (!drag.current) setActive(false); }}
          onPointerMove={(e) => { if (e.pointerType === 'mouse' || drag.current) at(e); }}
          onPointerDown={(e) => { drag.current = true; setActive(true); at(e); e.target.setPointerCapture?.(e.pointerId); }}
          onPointerUp={() => { drag.current = false; }}>
          <img className="glass-base" key={`b-${p.id}`} src={p.images[0]} alt={`${p.name}, foto de producto`} draggable="false" />
          <div className="glass-lens" style={{ width: L, height: L, left: px, top: py }}>
            <div className="glass-alt" style={{
              backgroundImage: `url(${p.lens})`,
              width: size.w * 1.08, height: size.h * 1.08,
              left: -px * 1.08 + L / 2, top: -py * 1.08 + L / 2,
            }} />
            <div className="glass-shine" />
          </div>
          <span className="glass-hint">{active ? 'Arrastra el lente' : 'Toca o pasa el cursor'}</span>
        </div>
      </div>
    </section>
  );
}
