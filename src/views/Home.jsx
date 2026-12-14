import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
  if (!p) return null;
  return (
    <section className="star" aria-label={t('home.starEyebrow')}>
      <Reveal>
        <p className="eyebrow">{t('home.starEyebrow')}</p>
        <h2 className="h1">{p.name}.</h2>
        <p className="lead">{t('home.starLead')}</p>
      </Reveal>
      <div className="star-stage">
        <div className="star-notes left">
          <Reveal className="star-note"><b>{t('home.embroideryRaise')}</b><span>{t('home.embroideryRaiseDesc')}</span></Reveal>
          <Reveal className="star-note" delay={120}><b>{t('home.suede')}</b><span>{t('home.suedeDesc')}</span></Reveal>
        </div>
        <div className="star-3d">
          {productDesign(p)
            ? <Suspense fallback={<Spin cutout={p.cutout || p.images[0]} frames={p.spin} alt={`Jockey ${p.name}`} />}><Cap3D design={productDesign(p)} dark label={`Jockey ${p.name}`} /></Suspense>
            : <Spin cutout={p.cutout || p.images[0]} frames={p.spin} alt={`Jockey ${p.name} girando`} />}
        </div>
        <div className="star-notes right">
          <Reveal className="star-note" delay={60}><b>{t('home.brim')}</b><span>{t('home.brimDesc')}</span></Reveal>
          <Reveal className="star-note" delay={180}><b>{t('home.back')}</b><span>{t('home.backDesc')}</span></Reveal>
        </div>
      </div>
      <p className="star-price">{clp(p.price)}</p>
      <div className="cta-row star-cta">
        <button className="btn btn-light btn-lg" onClick={() => add(p)} disabled={p.soldOut}>{p.soldOut ? t('home.soldOut') : t('home.buy')}</button>
        <Link className="link" to={`/jockey/${p.slug}`} style={{ color: '#f5f5f7' }}>{t('home.viewDetails')}</Link>
      </div>
    </section>
  );
}

function Detail({ p }) {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  if (!p?.macro) return null;
  return (
    <section className="detail" aria-label={t('home.detailHeadline')}>
      <div className="detail-grid">
        <Reveal><Loupe src={p.macro} hi={p.macroHd || p.macro} alt={`Primer plano del bordado de ${p.name}`} zoom={2.8} onOpen={() => setOpen(true)} /></Reveal>
        <Reveal className="detail-copy" delay={120}>
          <h2 className="h2">{t('home.detailHeadline')}</h2>
          <p>{t('home.detailBody')}</p>
          <ul className="detail-facts">
            <li><b>{t('home.factRelief')}</b><span>{t('home.factReliefDesc')}</span></li>
            <li><b>{t('home.factColor')}</b><span>{t('home.factColorDesc')}</span></li>
            <li><b>{t('home.factDetail')}</b><span>{t('home.factDetailDesc')}</span></li>
          </ul>
          <button className="btn btn-light" style={{ marginTop: 24 }} onClick={() => setOpen(true)}>{t('home.zoomBtn')}</button>
        </Reveal>
      </div>
      {open && <Zoomer images={[p.macroHd || p.macro]} focus={p.macroFocus || { x: 0.54, y: 0.34, w: 0.41, h: 0.63 }} initialZoom={3} title={`${p.name} · bordado`} onClose={() => setOpen(false)} />}
    </section>
  );
}

function CreateYours({ custom }) {
  const { t } = useTranslation();
  if (!custom) return null;
  const open = () => window.dispatchEvent(new Event('ms:designer'));
  return (
    <section className="create-sec" aria-label={t('home.createEyebrow')}>
      <div className="wrap create-grid">
        <Reveal className="create-copy">
          <p className="eyebrow">{t('home.createEyebrow')}</p>
          <h2 className="h1" dangerouslySetInnerHTML={{ __html: t('home.createHeadline') }} />
          <p className="lead">{t('home.createLead')}</p>
          <div className="create-luna"><Mascot size={56} /><p>{t('home.lunaGreet')}</p></div>
          <button className="btn btn-dark btn-lg" onClick={open}>{t('home.createBtn')}</button>
          <p className="small muted" style={{ marginTop: 12 }}>{t('home.createFrom', { price: clp(custom.price), leadTime: custom.leadTime })}</p>
        </Reveal>
        <div className="create-caps" onClick={open} role="button" tabIndex={0} aria-label={t('home.createBtn')}>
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
  const { t } = useTranslation();
  const by = (s) => products.find((p) => p.slug === s);
  const others = products.filter((p) => !['the-romantic', 'the-outlaw'].includes(p.slug));
  const free = config?.shipping?.freeThreshold;

  return (
    <>
      <section className="hero">
        <img className="hero-img" src="/img/hero.webp" alt={t('home.heroAlt')} fetchpriority="high" />
        <div className="hero-copy">
          <Reveal>
            <h1 className="display" dangerouslySetInnerHTML={{ __html: t('home.heroHeadline') }} />
            <p className="lead" dangerouslySetInnerHTML={{ __html: t('home.heroLead') }} />
            <p style={{ color: '#f5f5f7', marginBottom: 32 }}>{t('home.heroSub')}</p>
            <div className="cta-row">
              <Link className="btn btn-light btn-lg" to="/tienda">{t('home.heroCta')}</Link>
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
                <Link className="link" to={`/jockey/${p.slug}`}>{t('home.moreInfo')}</Link>
                <Link className="link" to={`/jockey/${p.slug}`}>{t('home.buy')}</Link>
              </div>
            </Reveal>
            <div className="tile-media"><Link to={`/jockey/${p.slug}`}><img src={p.images[0]} alt={`Jockey ${p.name}`} loading="lazy" /></Link></div>
          </section>
        ))}
        <section className="tile light">
          <Reveal>
            <h2 className="h2">{t('home.shopAll')}</h2>
            <p className="lead">{t('home.shopAllLead')}</p>
            <div className="cta-row"><Link className="link" to="/tienda">{t('home.viewAll')}</Link></div>
          </Reveal>
          <div className="tile-media"><Link to="/tienda"><img src="/img/romantic-4.webp" alt="Moon Safari en uso" loading="lazy" /></Link></div>
        </section>
      </div>

      <section className="shelf-sec" id="coleccion">
        <div className="wrap shelf-head">
          <Reveal><h2 className="h2" dangerouslySetInnerHTML={{ __html: t('home.collectionTitle') }} /></Reveal>
          <Link className="link" to="/tienda">{t('home.viewAllLink')}</Link>
        </div>
        <div className="wrap home-grid">{products.filter((p) => !p.variantOf).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <section className="wrap benefits">
        <Reveal className="benefit"><Truck /><h3>{t('home.benefitShippingTitle')}</h3><p>{free ? t('home.benefitShippingFree', { price: clp(free) }) : t('home.benefitShippingCourier')}</p></Reveal>
        <Reveal className="benefit" delay={80}><Shield /><h3>{t('home.benefitPayTitle')}</h3><p>{t('home.benefitPayDesc')}</p></Reveal>
        <Reveal className="benefit" delay={160}><Needle /><h3>{t('home.benefitEmbTitle')}</h3><p>{t('home.benefitEmbDesc')}</p></Reveal>
        <Reveal className="benefit" delay={240}><Gift /><h3>{config?.promo?.enabled ? t('home.benefitPromoTitle', { pct: config.promo.percent, min: config.promo.minQty }) : t('home.benefitGiftTitle')}</h3><p>{config?.promo?.enabled ? t('home.benefitPromoDesc') : t('home.benefitGiftDesc')}</p></Reveal>
      </section>

      <section className="manifesto">
        <Reveal>
          <span className="brand-word">{t('home.spiritWord')}</span>
          <p className="big" dangerouslySetInnerHTML={{ __html: t('home.spiritBig') }} />
          <p className="lead" style={{ marginTop: 24 }}>{t('home.spiritP1')}</p>
          <p className="lead">{t('home.spiritP2')}</p>
          <p style={{ marginTop: 24, opacity: 0.7, fontStyle: 'italic' }}>{t('home.spiritTagline1')}</p>
          <p style={{ opacity: 0.7, fontStyle: 'italic' }}>{t('home.spiritTagline2')}</p>
          <div className="cta-row" style={{ marginTop: 40 }}><Link className="btn btn-light btn-lg" to="/tienda">{t('home.spiritCta')}</Link></div>
        </Reveal>
      </section>

    </>
  );
}
