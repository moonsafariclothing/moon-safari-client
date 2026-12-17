import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext.jsx';
import { api, clp } from '../lib/api.js';
import { ProductCard, Reveal } from '../components/UI.jsx';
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
import { Truck, Lock, Store, Return } from '../components/Icons.jsx';
import { characterFor } from '../lib/characters.js';
import { lazy, Suspense } from 'react';
import { Spin, Loupe, Zoomer } from '../components/Showcase.jsx';
import { productDesign } from '../three/designs.js';
const Cap3D = lazy(() => import('../three/Cap3D.jsx'));

export default function Product() {
  const { slug } = useParams();
  const { products, add, config } = useShop();
  const { t, i18n } = useTranslation();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    setP(null); setImg(-1); setQty(1); setErr('');
    api(`/products/${slug}`).then((d) => { setP(d); document.title = `${d.name} · ${d.color} | Moon Safari`; }).catch((e) => setErr(e.message));
  }, [slug]);

  // (va antes de los return tempranos: los hooks deben ejecutarse siempre en el mismo orden)
  // Botón de compra flotante (abajo a la derecha) cuando el botón principal sale de la pantalla
  const mainBuy = useRef(null);
  const [floatBuy, setFloatBuy] = useState(false);
  useEffect(() => {
    const el = mainBuy.current; if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setFloatBuy(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, [p?.slug]);

  if (err) return <div className="prose"><h1>{t('product.notFound')}</h1><Link className="btn btn-dark" to="/tienda">{t('product.viewCollection')}</Link></div>;
  if (!p) return <div className="wrap" style={{ padding: '80px 0' }}><p className="muted">{t('product.loading')}</p></div>;

  const free = config?.shipping?.freeThreshold;
  const promo = config?.promo;
  const familia = p.variantOf || p.slug;
  const colores = products.filter((x) => (x.variantOf || x.slug) === familia);
  const related = products.filter((x) => (x.variantOf || x.slug) !== familia).slice(0, 3);
  const buy = () => add(p, qty);
  const zoomImgs = p.macro ? [p.macroHd || p.macro, ...p.images] : p.images;
  const focusOf = (src) => (src === (p.macroHd || p.macro) ? (p.macroFocus || { x: 0.54, y: 0.34, w: 0.41, h: 0.63 }) : (p.focus || { x: 0.5, y: 0.4, w: 0.3, h: 0.3 }));
  const openZoom = (idx, toDetail) => {
    const start = toDetail ? 0 : idx + (p.macro ? 1 : 0);
    setZoom({ start, focus: focusOf(zoomImgs[0]), focusIndex: 0, initialZoom: toDetail ? 3.2 : 1 });
  };

  const eyebrow = p.soldOut ? t('product.soldOut') : p.lowStock ? t('product.lowStock', { n: p.lowStock }) : p.featured ? t('product.bestSeller') : t('product.new');

  return (
    <>
      <div className="wrap pdp">
        <div className="gallery">
          {img === -1 && (p.cutout || productDesign(p))
            ? <div className="pdp-spin">{productDesign(p)
                ? <Suspense fallback={<Spin cutout={p.cutout} frames={p.spin} alt={`Jockey ${p.name}`} size={460} />}><Cap3D design={productDesign(p)} label={`Jockey ${p.name}`} /></Suspense>
                : <Spin cutout={p.cutout} frames={p.spin} alt={`Jockey ${p.name}`} size={460} />}</div>
            : <Loupe key={img} className="gallery-main" ratio="1 / 1" src={p.images[Math.max(0, img)]} hi={p.hd?.[Math.max(0, img)]} alt={`Jockey ${p.name} ${p.color}, foto ${Math.max(0, img) + 1}`} zoom={2.4} onOpen={() => openZoom(Math.max(0, img), false)} />}
          {(p.images.length > 1 || p.cutout) && (
            <div className="thumbs" role="tablist" aria-label={t('product.viewPhoto', { n: 1 }).replace(' 1', 's')}>
              {(p.cutout || productDesign(p)) && <button className={`spin-thumb ${img === -1 ? 'on' : ''}`} onClick={() => setImg(-1)} aria-label={t('product.view360')}>360°</button>}
              {p.images.map((src, i) => (
                <button key={src} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={t('product.viewPhoto', { n: i + 1 })}><img src={src} alt="" /></button>
              ))}
            </div>
          )}
          <button className="btn btn-ghost zoom-cta" onClick={() => openZoom(0, true)}>{t('product.zoomBtn')}</button>
        </div>

        <div className="buy">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="h1">{p.name}</h1>
          <p className="tagline">{translateTagline(p.tagline, i18n.language)}</p>
          {(() => {
            const ch = characterFor(p);
            const story = i18n.language?.startsWith('en') && ch ? ch.en.body : p.story;
            return (
              <div className="product-story">
                {ch && <span className="product-story-num">{String(ch.n).padStart(2, '0')} · {ch.name}</span>}
                <p>{story}</p>
                {ch && <p className="product-story-motto">{ch.motto}</p>}
              </div>
            );
          })()}
          <div className="buy-price">{clp(p.price)}{p.compareAt > p.price && <s>{clp(p.compareAt)}</s>}</div>
          {promo?.enabled && <div className="promo-pill" style={{ marginTop: 12 }}>{promo.label}</div>}

          <div className="buy-box">
            <div>
              <span className="small muted">{t('product.colorLabel')}</span>
              <div style={{ fontWeight: 600, marginTop: 4 }}><i className="swatch" style={{ background: p.colorHex }} />{translateColor(p.color, i18n.language)}</div>
              {colores.length > 1 && (
                <div className="filters" role="group" aria-label={t('product.otherColors')} style={{ marginTop: 10, gap: 6 }}>
                  {colores.map((x) => (
                    <Link key={x.slug} to={`/jockey/${x.slug}`} className={`chip ${x.slug === p.slug ? 'on' : ''}`} aria-current={x.slug === p.slug ? 'true' : undefined}>
                      <i className="swatch" style={{ background: x.colorHex, margin: 0 }} />{translateColor(x.color, i18n.language)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div><span className="small muted">{t('product.sizeLabel')}</span><div style={{ fontWeight: 600, marginTop: 4 }}>{t('product.sizeValue')}</div></div>
            <div className="buy-row">
              <div className="qty" aria-label={t('product.qtyLabel')}>
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label={t('product.qtyMinus')}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(p.lowStock || 20, q + 1))} aria-label={t('product.qtyPlus')}>+</button>
              </div>
              <button ref={mainBuy} className="btn btn-dark btn-lg" onClick={buy} disabled={p.soldOut}>{p.soldOut ? t('product.soldOut') : t('product.addToBag')}</button>
            </div>
            <ul className="perks">
              <li><Truck /><span><b>{t('product.shippingPerkBold')}</b> {free ? t('product.shippingFree', { price: clp(free) }) : ''}{t('product.shippingPerkCity')}</span></li>
              {config?.shipping?.pickup && <li><Store /><span><b>{t('product.pickupPerkBold')}</b> {config.shipping.pickup.hours}</span></li>}
              <li><Lock /><span><b>{t('product.paymentPerkBold')}</b> {t('product.paymentPerkDesc')}</span></li>
              <li><Return /><span><b>{t('product.returnsPerkBold')}</b> <Link to="/terminos" style={{ textDecoration: 'underline' }}>{t('product.returnsLink')}</Link></span></li>
            </ul>
          </div>

          <details className="acc" open><summary>{t('product.detailsAccordion')}</summary><ul>{[1,2,3,4,5].map((n) => <li key={n}>{t(`product.detail${n}`)}</li>)}</ul></details>
          <details className="acc"><summary>{t('product.shippingAccordion')}</summary><ul><li>{t('product.shipping1')}</li><li>{t('product.shipping2')}</li><li>{t('product.shipping3')}</li></ul></details>
          <details className="acc"><summary>{t('product.careAccordion')}</summary><ul><li>{t('product.care1')}</li><li>{t('product.care2')}</li><li>{t('product.care3')}</li></ul></details>
        </div>
      </div>

      {p.images.length > 2 && (
        <section className="mosaic" aria-label={`${p.name} en uso`}>
          {p.images.slice(1, 5).map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
        </section>
      )}

      <section className="shelf-sec">
        <div className="wrap shelf-head">
          <Reveal><h2 className="h2" dangerouslySetInnerHTML={{ __html: t('product.relatedTitle', { sub: promo?.enabled ? t('product.relatedPromo', { min: promo.minQty, pct: promo.percent }) : t('product.relatedMore') }) }} /></Reveal>
        </div>
        <div className="shelf">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
      </section>

      {zoom && <Zoomer images={zoomImgs} start={zoom.start} focus={zoom.focus} focusIndex={zoom.focusIndex} initialZoom={zoom.initialZoom} title={p.name} onClose={() => setZoom(null)} />}

      <div className={`sticky-buy ${floatBuy ? 'on' : ''}`}>
        <div><b>{p.name}</b><div className="small">{clp(p.price)}</div></div>
        <button className="btn btn-dark" onClick={buy} disabled={p.soldOut}>{p.soldOut ? t('product.soldOut') : t('product.addToBag')}</button>
      </div>
    </>
  );
}
