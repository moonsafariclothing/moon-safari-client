import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useShop } from '../context/ShopContext.jsx';
import { clp } from '../lib/api.js';
import { Reveal, ProductCard } from '../components/UI.jsx';
import { Truck, Shield, Needle, Gift } from '../components/Icons.jsx';
import { useState, useEffect } from 'react';
import { Rack } from '../components/Experiences.jsx';
import CapSVG from '../components/CapSVG.jsx';
import { customDesign } from '../three/designs.js';
function Snap({ design }) {
  const [src, setSrc] = useState(null);
  useEffect(() => { let on = true; import('../three/snapshot.js').then(({ snapshot }) => snapshot(customDesign(design))).then((u) => on && setSrc(u)); return () => { on = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return src ? <img src={src} alt="" /> : <CapSVG design={design} />;
}
import Mascot from '../components/Mascot.jsx';

// Find Your Spirit: 5 looks estilo sticker/polaroid, cada uno con su personaje
const LOOKS = [
  { n: 5, name: 'The Queen', motto: 'Own your crown', slug: 'the-king' },
  { n: 25, name: 'The Romantic', motto: 'Love deeply', slug: 'the-romantic' },
  { n: 21, name: 'The Illuminati', motto: 'See beyond', slug: 'the-undercover' },
  { n: 14, name: 'The Classy', motto: 'Stay untamed', slug: 'the-muse' },
  { n: 17, name: 'The Cool', motto: 'Stay cool', slug: 'the-cool' },
].map((l) => ({ ...l, src: `/img%20modelo/modelo%20(${l.n}).jpeg` }));
// Diseño de la sección: 'poster' (afiche streetwear) o 'polaroid' (fotos inclinadas con cinta)
const FYS_STYLE = 'poster';
const NUM = { 'the-king': '09', 'the-romantic': '01', 'the-undercover': '07', 'the-muse': '05', 'the-cool': '02' };
const TICKER = ['Find your spirit', 'Stay wild', 'Not made to follow', 'Love deeply', 'Own the streets'];

function Star({ p }) {
  const { add } = useShop();
  const { t } = useTranslation();

  if (!p) return null;
  return (
    <section className="star" aria-label={t('home.starEyebrow')}>
      {FYS_STYLE === 'poster' ? (
        <div className="fyp">
          {(() => { const h = LOOKS[2]; return (
            <Link to={`/jockey/${h.slug}`} className="fyp-hero">
              <img src={h.src} alt={`Look ${h.name}`} loading="lazy" />
              <span className="fyp-drop">Drop 2026 · 9 spirits</span>
              <h2 className="fyp-title" aria-label={t('home.starHeadline')}>Find<br />your<br /><em>spirit.</em></h2>
              <span className="fyp-hero-tag"><b>{NUM[h.slug]} — {h.name}</b><i>#{h.motto.replace(/\s+/g, '')}</i></span>
            </Link>
          ); })()}
          <div className="fyp-grid">
            {LOOKS.filter((_, i) => i !== 2).map((l) => (
              <Link key={l.n} to={`/jockey/${l.slug}`} className="fyp-tile">
                <img src={l.src} alt={`Look ${l.name}`} loading="lazy" />
                <span className="fyp-num">{NUM[l.slug]}</span>
                <span className="fyp-shop">Shop →</span>
                <span className="fyp-tile-tag"><b>{l.name}</b><i>#{l.motto.replace(/\s+/g, '')}</i></span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <>
        <div className="fys-head">
          <p className="eyebrow">{t('home.starEyebrow')}</p>
          <h2 className="fys-title" aria-label={t('home.starHeadline')}>
            <span>Find your</span>
            <span className="fys-outline">Spirit</span>
          </h2>
        </div>

        <div className="fys-wall">
          {LOOKS.map((l, i) => (
            <Link key={l.n} to={`/jockey/${l.slug}`} className={`fys-card fys-card-${i}`}>
              <span className="fys-tape" aria-hidden="true" />
              <span className="fys-photo"><img src={l.src} alt={`Look ${l.name}`} loading="lazy" /></span>
              <span className="fys-caption"><b>{l.name}</b><i>#{l.motto.replace(/\s+/g, '')}</i></span>
            </Link>
          ))}
          <span className="fys-sticker fys-sticker-a" aria-hidden="true">Stay<br />Wild</span>
          <span className="fys-sticker fys-sticker-b" aria-hidden="true">★ 9 spirits</span>
        </div>
        </>
      )}

      <div className="fys-ticker" aria-hidden="true">
        <div className="fys-ticker-track">
          {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((w, i) => <span key={i}>{w}<em>✦</em></span>)}
        </div>
      </div>

      <div className="star-feats">
        <Reveal className="star-feat"><b>{t('home.embroidery3d')}</b><span>{t('home.embroidery3dDesc')}</span></Reveal>
        <Reveal className="star-feat" delay={60}><b>{t('home.suedeFinish')}</b><span>{t('home.suedeFinishDesc')}</span></Reveal>
        <Reveal className="star-feat" delay={120}><b>{t('home.brim')}</b><span>{t('home.brimDesc')}</span></Reveal>
        <Reveal className="star-feat" delay={180}><b>{t('home.back')}</b><span>{t('home.backDesc')}</span></Reveal>
      </div>

      <p className="star-price">{clp(p.price)}</p>
      <div className="cta-row star-cta">
        <button className="btn btn-light btn-lg" onClick={() => add(p)} disabled={p.soldOut}>{p.soldOut ? t('home.soldOut') : t('home.buy')}</button>
        <Link className="link" to={`/jockey/${p.slug}`} style={{ color: '#f5f5f7' }}>{t('home.viewDetails')}</Link>
      </div>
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
  const others = products.filter((p) => p.slug !== 'the-romantic' && !p.variantOf);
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

      <Star p={by('the-romantic') || products.find((p) => !p.variantOf)} />

      <Rack products={products} />
      <CreateYours custom={config?.custom} />

      <div className="grid-2">
        {others.slice(0, 3).map((p, i) => (
          <section key={p.id} className={`tile ${i % 3 === 0 ? 'soft' : i % 3 === 1 ? 'dark' : 'light'}`}>
            <Reveal>
              <h2 className="h2">{p.name}</h2>
              <p className="lead">{p.tagline}</p>
              <div className="cta-row">
                <Link className="link" to={`/jockey/${p.slug}`}>{t('home.moreInfo')}</Link>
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
          <div className="tile-media"><Link to="/tienda"><img src="/img/negro/urban-bandana-oliva-1.webp" alt="Colección Moon Safari" loading="lazy" /></Link></div>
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

      <section className="manifesto-teaser" id="our-spirit">
        <Reveal>
          <p className="eyebrow">Our Spirit</p>
          <p className="big" style={{ maxWidth: 640, margin: '16px auto 0' }} dangerouslySetInnerHTML={{ __html: t('home.spiritTagline1') }} />
          <div className="cta-row" style={{ marginTop: 32 }}>
            <Link className="btn btn-light" to="/spirit">{t('home.spiritCta')}</Link>
          </div>
        </Reveal>
      </section>

    </>
  );
}
