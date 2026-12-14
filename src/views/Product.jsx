import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import { api, clp } from '../lib/api.js';
import { ProductCard, Reveal } from '../components/UI.jsx';
import { Truck, Lock, Store, Return } from '../components/Icons.jsx';
import { lazy, Suspense } from 'react';
import { Spin, Loupe, Zoomer } from '../components/Showcase.jsx';
import { productDesign } from '../three/designs.js';
const Cap3D = lazy(() => import('../three/Cap3D.jsx'));

export default function Product() {
  const { slug } = useParams();
  const { products, add, config } = useShop();
  const [p, setP] = useState(null);
  const [err, setErr] = useState('');
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    setP(null); setImg(-1); setQty(1); setErr('');
    api(`/products/${slug}`).then((d) => { setP(d); document.title = `${d.name} · ${d.color} | Moon Safari`; }).catch((e) => setErr(e.message));
  }, [slug]);

  if (err) return <div className="prose"><h1>No encontramos este jockey.</h1><Link className="btn btn-dark" to="/tienda">Ver la colección</Link></div>;
  if (!p) return <div className="wrap" style={{ padding: '80px 0' }}><p className="muted">Cargando…</p></div>;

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
            <div className="thumbs" role="tablist" aria-label="Fotos">
              {(p.cutout || productDesign(p)) && <button className={`spin-thumb ${img === -1 ? 'on' : ''}`} onClick={() => setImg(-1)} aria-label="Ver en 360°">360°</button>}
              {p.images.map((src, i) => (
                <button key={src} className={i === img ? 'on' : ''} onClick={() => setImg(i)} aria-label={`Ver foto ${i + 1}`}><img src={src} alt="" /></button>
              ))}
            </div>
          )}
          <button className="btn btn-ghost zoom-cta" onClick={() => openZoom(0, true)}>Zoom al detalle del bordado</button>
        </div>

        <div className="buy">
          <span className="eyebrow">{p.soldOut ? 'Agotado' : p.lowStock ? `¡Solo quedan ${p.lowStock}!` : p.featured ? 'Más vendido' : 'Nuevo'}</span>
          <h1 className="h1">{p.name}</h1>
          <p className="tagline">{p.tagline}</p>
          <div className="buy-price">{clp(p.price)}{p.compareAt > p.price && <s>{clp(p.compareAt)}</s>}</div>
          {promo?.enabled && <div className="promo-pill" style={{ marginTop: 12 }}>{promo.label}</div>}

          <div className="buy-box">
            <div><span className="small muted">Color</span><div style={{ fontWeight: 600, marginTop: 4 }}><i className="swatch" style={{ background: p.colorHex }} />{p.color}</div>
              {colores.length > 1 && (
                <div className="filters" role="group" aria-label="Otros colores" style={{ marginTop: 10, gap: 6 }}>
                  {colores.map((x) => (
                    <Link key={x.slug} to={`/jockey/${x.slug}`} className={`chip ${x.slug === p.slug ? 'on' : ''}`} aria-current={x.slug === p.slug ? 'true' : undefined}>
                      <i className="swatch" style={{ background: x.colorHex, margin: 0 }} />{x.color}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div><span className="small muted">Talla</span><div style={{ fontWeight: 600, marginTop: 4 }}>Única · ajustable</div></div>
            <div className="buy-row">
              <div className="qty" aria-label="Cantidad">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Menos">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(p.lowStock || 20, q + 1))} aria-label="Más">+</button>
              </div>
              <button className="btn btn-dark btn-lg" onClick={buy} disabled={p.soldOut}>{p.soldOut ? 'Agotado' : 'Agregar a la bolsa'}</button>
            </div>
            <ul className="perks">
              <li><Truck /><span><b>Despacho a todo Chile.</b> {free ? `Gratis en compras sobre ${clp(free)}.` : ''} En Santiago, 24 a 48 horas hábiles.</span></li>
              {config?.shipping?.pickup && <li><Store /><span><b>Retiro en tienda gratis.</b> {config.shipping.pickup.hours}</span></li>}
              <li><Lock /><span><b>Pago seguro</b> con Webpay, Mercado Pago, Flow o transferencia.</span></li>
              <li><Return /><span><b>Cambios y devoluciones.</b> <Link to="/terminos" style={{ textDecoration: 'underline' }}>Revisa las condiciones</Link></span></li>
            </ul>
          </div>

          <p style={{ color: 'var(--ink-2)' }}>{p.story}</p>
          <details className="acc" open><summary>Todo está en los detalles</summary><ul>{p.details.map((d) => <li key={d}>{d}</li>)}</ul></details>
          <details className="acc"><summary>Envíos</summary><ul><li>Santiago: envío propio por comuna, 24 a 48 h hábiles.</li><li>Regiones: courier a domicilio, 2 a 5 días hábiles.</li><li>Recibirás el número de seguimiento por correo.</li></ul></details>
          <details className="acc"><summary>Cuidados</summary><ul><li>Limpiar con paño húmedo o cepillo suave.</li><li>No lavar en máquina ni usar secadora.</li><li>Guardar lejos del sol directo para mantener el color.</li></ul></details>
        </div>
      </div>

      {p.images.length > 2 && (
        <section className="mosaic" aria-label={`${p.name} en uso`}>
          {p.images.slice(1, 5).map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
        </section>
      )}

      <section className="shelf-sec">
        <div className="wrap shelf-head"><Reveal><h2 className="h2">Completa tu look. <span className="muted">{promo?.enabled ? `Lleva ${promo.minQty} y ahorra ${promo.percent}%.` : 'Más de la colección.'}</span></h2></Reveal></div>
        <div className="shelf">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
      </section>

      {zoom && <Zoomer images={zoomImgs} start={zoom.start} focus={zoom.focus} focusIndex={zoom.focusIndex} initialZoom={zoom.initialZoom} title={p.name} onClose={() => setZoom(null)} />}

      <div className="sticky-buy">
        <div><b>{p.name}</b><div className="small">{clp(p.price)}</div></div>
        <button className="btn btn-dark" onClick={buy} disabled={p.soldOut}>{p.soldOut ? 'Agotado' : 'Agregar a la bolsa'}</button>
      </div>
    </>
  );
}
