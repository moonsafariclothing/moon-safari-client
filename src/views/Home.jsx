import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext.jsx';
import { clp } from '../lib/api.js';
import { Reveal, ProductCard } from '../components/UI.jsx';
import { Truck, Shield, Needle, Gift } from '../components/Icons.jsx';
import { lazy, Suspense, useState } from 'react';
import { productDesign } from '../three/designs.js';
const Cap3D = lazy(() => import('../three/Cap3D.jsx'));
import { Spin, Loupe, Zoomer } from '../components/Showcase.jsx';
import { Rack, Looks, GlassLens } from '../components/Experiences.jsx';
import CapSVG from '../components/CapSVG.jsx';
import { customDesign } from '../three/designs.js';
import { useEffect } from 'react';
function Snap({ design }) {
  const [src, setSrc] = useState(null);
  useEffect(() => { let on = true; import('../three/snapshot.js').then(({ snapshot }) => snapshot(customDesign(design))).then((u) => on && setSrc(u)); return () => { on = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return src ? <img src={src} alt="" /> : <CapSVG design={design} />;
}
import Mascot from '../components/Mascot.jsx';

function Star({ p }) {
  const { add } = useShop();
  if (!p) return null;
  return (
    <section className="star" aria-label="Producto estrella">
      <Reveal>
        <p className="eyebrow">Producto estrella</p>
        <h2 className="h1">{p.name}.</h2>
        <p className="lead">Gíralo 360°. Míralo por todos lados.</p>
      </Reveal>
      <div className="star-stage">
        <div className="star-notes left">
          <Reveal className="star-note"><b>Bordado en relieve</b><span>Alta densidad, se siente al tacto.</span></Reveal>
          <Reveal className="star-note" delay={120}><b>Terminación tipo gamuza</b><span>Suave y aterciopelada.</span></Reveal>
        </div>
        <div className="star-3d">
          {productDesign(p)
            ? <Suspense fallback={<Spin cutout={p.cutout || p.images[0]} frames={p.spin} alt={`Jockey ${p.name}`} />}><Cap3D design={productDesign(p)} dark label={`Jockey ${p.name}`} /></Suspense>
            : <Spin cutout={p.cutout || p.images[0]} frames={p.spin} alt={`Jockey ${p.name} girando`} />}
        </div>
        <div className="star-notes right">
          <Reveal className="star-note" delay={60}><b>Visera curva</b><span>Costuras paralelas de precisión.</span></Reveal>
          <Reveal className="star-note" delay={180}><b>Ajuste trasero</b><span>Cierre snapback, talla única.</span></Reveal>
        </div>
      </div>
      <p className="star-price">{clp(p.price)}</p>
      <div className="cta-row star-cta">
        <button className="btn btn-light btn-lg" onClick={() => add(p)} disabled={p.soldOut}>{p.soldOut ? 'Agotado' : 'Comprar'}</button>
        <Link className="link" to={`/jockey/${p.slug}`} style={{ color: '#f5f5f7' }}>Ver detalles</Link>
      </div>
    </section>
  );
}

function Detail({ p }) {
  const [open, setOpen] = useState(false);
  if (!p?.macro) return null;
  return (
    <section className="detail" aria-label="Detalle del bordado">
      <div className="detail-grid">
        <Reveal><Loupe src={p.macro} hi={p.macroHd || p.macro} alt={`Primer plano del bordado de ${p.name}`} zoom={2.8} onOpen={() => setOpen(true)} /></Reveal>
        <Reveal className="detail-copy" delay={120}>
          <h2 className="h2">Mira cada puntada.</h2>
          <p>El conejo se borda hilo a hilo, en capas, hasta que el pelaje toma volumen. Acerca la lupa y descúbrelo.</p>
          <ul className="detail-facts">
            <li><b>Relieve</b><span>Bordado elevado de alta densidad, con volumen real.</span></li>
            <li><b>Color</b><span>Ojo ámbar, oreja rosada, rosa roja y hojas verdes: cada tono es un hilo distinto.</span></li>
            <li><b>Detalle</b><span>Bigotes, pelaje y pétalos definidos puntada a puntada.</span></li>
          </ul>
          <button className="btn btn-light" style={{ marginTop: 24 }} onClick={() => setOpen(true)}>Zoom al detalle del bordado</button>
        </Reveal>
      </div>
      {open && <Zoomer images={[p.macroHd || p.macro]} focus={p.macroFocus || { x: 0.54, y: 0.34, w: 0.41, h: 0.63 }} initialZoom={3} title={`${p.name} · bordado`} onClose={() => setOpen(false)} />}
    </section>
  );
}

function CreateYours({ custom }) {
  if (!custom) return null;
  const open = () => window.dispatchEvent(new Event('ms:designer'));
  return (
    <section className="create-sec" aria-label="Crea tu jockey">
      <div className="wrap create-grid">
        <Reveal className="create-copy">
          <p className="eyebrow">Hecho por ti</p>
          <h2 className="h1">Crea tu jockey.<br /><span>Con ayuda de Luna.</span></h2>
          <p className="lead">Elige tu animal (conejo, lobo, pantera, ciervo, gorila, león, águila, zorro o serpiente), el color, la visera y el hilo. Lo ves girar 360° y lo fabricamos para ti.</p>
          <div className="create-luna"><Mascot size={56} /><p>¡Hola! Soy Luna. ¿Diseñamos uno juntos?</p></div>
          <button className="btn btn-dark btn-lg" onClick={open}>Diseñar mi jockey</button>
          <p className="small muted" style={{ marginTop: 12 }}>Desde {clp(custom.price)} · Fabricado a pedido en {custom.leadTime}</p>
        </Reveal>
        <div className="create-caps" onClick={open} role="button" tabIndex={0} aria-label="Abrir el creador de jockeys">
          <Snap design={{ animal: 'leon', motif: 'solo', color: 'cafe', visor: 'igual', thread: 'dorado', initials: '' }} />
          <Snap design={{ animal: 'conejo', motif: 'rosa', color: 'hueso', visor: 'igual', thread: 'original', initials: 'MS' }} />
          <Snap design={{ animal: 'lobo', motif: 'solo', color: 'marino', visor: 'negro', thread: 'gris', initials: '' }} />
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { products, config } = useShop();
  const by = (s) => products.find((p) => p.slug === s);
  const others = products.filter((p) => !['the-romantic', 'the-outlaw'].includes(p.slug));
  const free = config?.shipping?.freeThreshold;

  return (
    <>
      <section className="hero">
        <img className="hero-img" src="/img/hero.webp" alt="Moon Safari: animales salvajes bajo la luna llena" fetchpriority="high" />
        <div className="hero-copy">
          <Reveal>
            <h1 className="display">Follow Your<br />Own Path.</h1>
            <p className="lead">No naciste para encajar.<br />Naciste para ser tú.</p>
            <p style={{ color: '#f5f5f7', marginBottom: 32 }}>Diseños exclusivos. Personalidades únicas.</p>
            <div className="cta-row">
              <Link className="btn btn-light btn-lg" to="/tienda">Descubre la colección</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Star p={by('the-outlaw')} />
      <Detail p={by('the-romantic')} />

      <Rack products={products} />
      <Looks looks={config?.looks} products={products} />
      <GlassLens products={products} />
      <CreateYours custom={config?.custom} />

      <div className="grid-2">
        {others.slice(0, 3).map((p, i) => (
          <section key={p.id} className={`tile ${i % 3 === 0 ? 'soft' : i % 3 === 1 ? 'dark' : 'light'}`}>
            <Reveal>
              <h2 className="h2">{p.name}</h2>
              <p className="lead">{p.tagline}</p>
              <div className="cta-row">
                <Link className="link" to={`/jockey/${p.slug}`}>Más información</Link>
                <Link className="link" to={`/jockey/${p.slug}`}>Comprar</Link>
              </div>
            </Reveal>
            <div className="tile-media"><Link to={`/jockey/${p.slug}`}><img src={p.images[0]} alt={`Jockey ${p.name}`} loading="lazy" /></Link></div>
          </section>
        ))}
        <section className="tile light">
          <Reveal>
            <h2 className="h2">Toda la colección.</h2>
            <p className="lead">Cada jockey cuenta una historia. ¿Cuál es la tuya?</p>
            <div className="cta-row"><Link className="link" to="/tienda">Ver todos</Link></div>
          </Reveal>
          <div className="tile-media"><Link to="/tienda"><img src="/img/romantic-4.webp" alt="Moon Safari en uso" loading="lazy" /></Link></div>
        </section>
      </div>

      <section className="shelf-sec" id="coleccion">
        <div className="wrap shelf-head">
          <Reveal><h2 className="h2">La colección. <span className="muted">Elige tu instinto.</span></h2></Reveal>
          <Link className="link" to="/tienda">Ver todo</Link>
        </div>
        <div className="wrap home-grid">{products.filter((p) => !p.variantOf).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="wrap benefits">
        <Reveal className="benefit"><Truck /><h3>Despacho a todo Chile</h3><p>{free ? `Envío gratis sobre ${clp(free)}.` : 'Courier a domicilio.'}</p></Reveal>
        <Reveal className="benefit" delay={80}><Shield /><h3>Pago 100% seguro</h3><p>Flow o transferencia bancaria.</p></Reveal>
        <Reveal className="benefit" delay={160}><Needle /><h3>Bordado premium</h3><p>Alta densidad, con relieve y detalle a mano alzada.</p></Reveal>
        <Reveal className="benefit" delay={240}><Gift /><h3>{config?.promo?.enabled ? `${config.promo.percent}% llevando ${config.promo.minQty}` : 'El regalo perfecto'}</h3><p>{config?.promo?.enabled ? 'Arma tu dúo o regala uno.' : 'Sorprende a quien quieres.'}</p></Reveal>
      </section>

      <section className="manifesto">
        <Reveal>
          <span className="brand-word">OUR SPIRIT</span>
          <p className="big">Moon Safari nace de la libertad de ser diferente. <span>La luna representa el misterio, la transformación y aquello que todavía nos queda por descubrir. Safari es la aventura, la libertad y el instinto de explorar nuevos caminos.</span></p>
          <p className="lead" style={{ marginTop: 24 }}>Nuestros animales reflejan distintas personalidades, emociones y formas de vivir. Cada uno tiene una historia. Cada uno representa una manera diferente de ver el mundo.</p>
          <p className="lead">Creamos diseños para personas que no necesitan encajar, que valoran la autenticidad y que encuentran en los pequeños detalles una forma de expresar quiénes son.</p>
          <p style={{ marginTop: 24, opacity: 0.7, fontStyle: 'italic' }}>Somos elegancia, instinto y libertad.</p>
          <p style={{ opacity: 0.7, fontStyle: 'italic' }}>Trust your instincts · Embrace the unknown · Follow your own path.</p>
          <div className="cta-row" style={{ marginTop: 40 }}><Link className="btn btn-light btn-lg" to="/tienda">Encuentra tu jockey</Link></div>
        </Reveal>
      </section>

    </>
  );
}
