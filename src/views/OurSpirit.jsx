import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Reveal } from '../components/UI.jsx';
import { CHARACTERS, NOT_MADE_TO_FOLLOW } from '../lib/characters.js';

/* Respaldo de la versión anterior: /_respaldo-spirit-2026-12/OurSpirit.jsx */

const M = (n) => `/img%20modelo/modelo%20(${n}).jpeg`;
const openDesigner = () => window.dispatchEvent(new Event('ms:designer'));

const COPY = {
  es: {
    heroSub: 'Moon Safari nace de la libertad de ser diferente.',
    nameEyebrow: 'El nombre',
    nameTitle: 'Dos palabras, una forma de vivir.',
    moon: 'La luna representa el misterio, la transformación y aquello que todavía nos queda por descubrir.',
    safari: 'Safari representa la aventura, la libertad y el instinto de explorar nuevos caminos.',
    whoEyebrow: 'Quiénes somos',
    charsEyebrow: 'Los personajes',
    see: 'Ver',
    processEyebrow: 'Cómo lo hacemos',
    processTitle: 'De una idea a tu cabeza.',
    steps: [
      ['Diseño', 'Cada personaje nace como un dibujo con personalidad propia: su mirada, su actitud, su historia.'],
      ['Digitalización', 'Traducimos el dibujo a puntadas. Densidad, dirección y color del hilo se deciden aquí.'],
      ['Bordado 3D', 'Bordado de alta densidad que levanta el diseño del tejido y le da relieve real.'],
      ['Revisión y despacho', 'Cada jockey se revisa antes de viajar a cualquier punto de Chile.'],
    ],
    closeLine: 'Somos elegancia, instinto y libertad.',
    closeCta: 'Encuentra tu jockey',
    closeJoin: 'Join the Safari',
    design: 'Haz tu diseño',
  },
  en: {
    heroSub: 'Moon Safari was born from the freedom to be different.',
    nameEyebrow: 'The name',
    nameTitle: 'Two words, one way of living.',
    moon: 'The moon represents mystery, transformation and everything we have yet to discover.',
    safari: 'Safari represents adventure, freedom and the instinct to explore new paths.',
    whoEyebrow: 'Who we are',
    charsEyebrow: 'The characters',
    see: 'See',
    processEyebrow: 'How we make it',
    processTitle: 'From an idea to your head.',
    steps: [
      ['Design', 'Every character starts as a drawing with its own personality: its gaze, its attitude, its story.'],
      ['Digitizing', 'We translate the drawing into stitches. Density, direction and thread color are decided here.'],
      ['3D embroidery', 'High-density embroidery that lifts the design off the fabric and gives it real relief.'],
      ['Check & ship', 'Every cap is checked before it travels anywhere in Chile.'],
    ],
    closeLine: 'We are elegance, instinct and freedom.',
    closeCta: 'Find your cap',
    closeJoin: 'Join the Safari',
    design: 'Design yours',
  },
};

const STRIP = [21, 14, 26, 34, 19];
const pad = (n) => String(n).padStart(2, '0');

function Characters({ lang, c }) {
  const [active, setActive] = useState(0);
  const ch = CHARACTERS[active];
  const txt = ch[lang];
  const listRef = useRef(null);

  // En móvil la lista es un carrusel horizontal: mantener visible el personaje activo.
  useEffect(() => {
    const list = listRef.current;
    const btn = list?.children[active];
    if (!list || !btn || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: btn.offsetLeft - (list.clientWidth - btn.offsetWidth) / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <section className="osp-chars" id="personajes">
      <div className="wrap">
        <Reveal className="osp-chars-head">
          <p className="osp-eyebrow">{c.charsEyebrow}</p>
          <h2 className="osp-chars-title">Not made <em>to follow.</em></h2>
          <p className="osp-chars-intro">{NOT_MADE_TO_FOLLOW[lang]}</p>
        </Reveal>

        <div className="osp-chars-ui">
          <ol ref={listRef} className="osp-chars-list" role="tablist" aria-label={c.charsEyebrow}>
            {CHARACTERS.map((x, i) => (
              <li key={x.slug}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  className={i === active ? 'on' : ''}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                >
                  <span className="n">{pad(x.n)}</span>
                  <span className="nm">{x.name}</span>
                  <span className="hd">{x[lang].head}</span>
                </button>
              </li>
            ))}
          </ol>

          <article className="osp-char" role="tabpanel" key={ch.slug} aria-live="polite">
            <div className="osp-char-img" style={{ '--tint': ch.color }}>
              <img src={ch.img} alt={`Jockey ${ch.name}`} />
              <span className="osp-char-num">{pad(ch.n)}</span>
            </div>
            <div className="osp-char-body">
              <h3>{ch.name}</h3>
              <p className="osp-char-head">{txt.head}</p>
              <p className="osp-char-text">{txt.body}</p>
              <p className="osp-char-motto">{ch.motto}</p>
              <Link className="btn btn-light" to={`/jockey/${ch.slug}`}>{c.see} {ch.name} →</Link>
            </div>
          </article>
        </div>

        <p className="osp-chars-motto">
          {NOT_MADE_TO_FOLLOW.motto.map((l) => <span key={l}>{l}</span>)}
        </p>
      </div>
    </section>
  );
}

export default function OurSpirit() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? 'en' : 'es';
  const c = COPY[lang];

  return (
    <div className="osp">
      {/* ── HERO ─────────────────────────────── */}
      <section className="osp-hero">
        <img className="osp-hero-bg" src={M(39)} alt="" fetchpriority="high" aria-hidden="true" />
        <div className="osp-hero-copy">
          <Reveal>
            <p className="osp-eyebrow">Our Spirit</p>
            <h1 className="osp-h1">Stay Wild.<em>Love Deeply.</em></h1>
            <p className="osp-hero-sub">{c.heroSub}</p>
          </Reveal>
        </div>
        <a className="osp-scroll" href="#nombre" aria-label="Scroll"><span /></a>
      </section>

      {/* ── EL NOMBRE ────────────────────────── */}
      <section className="osp-name" id="nombre">
        <div className="wrap">
          <Reveal className="osp-head">
            <p className="osp-eyebrow dark">{c.nameEyebrow}</p>
            <h2 className="osp-h2">{c.nameTitle}</h2>
          </Reveal>
          <div className="osp-name-grid">
            <Reveal className="osp-word">
              <svg className="osp-glyph" viewBox="0 0 48 48" aria-hidden="true"><path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" fill="currentColor" /></svg>
              <h3>Moon</h3>
              <p>{c.moon}</p>
            </Reveal>
            <span className="osp-plus" aria-hidden="true">+</span>
            <Reveal className="osp-word" delay={120}>
              <svg className="osp-glyph" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l4.5 15.5L44 24l-15.5 4.5L24 44l-4.5-15.5L4 24l15.5-4.5z" fill="currentColor" /></svg>
              <h3>Safari</h3>
              <p>{c.safari}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── QUIÉNES SOMOS ────────────────────── */}
      <section className="osp-who">
        <div className="wrap osp-who-grid">
          <figure className="osp-who-img">
            <img src={M(24)} alt="Jockey Moon Safari bordado" loading="lazy" />
          </figure>
          <Reveal className="osp-who-copy">
            <p className="osp-eyebrow dark">{c.whoEyebrow}</p>
            <p className="osp-who-big">{t('home.spiritP1')}</p>
            <p className="osp-who-text">{t('home.spiritP2')}</p>
          </Reveal>
        </div>
      </section>

      {/* ── LOS 9 PERSONAJES ─────────────────── */}
      <Characters lang={lang} c={c} />

      {/* ── PROCESO ──────────────────────────── */}
      <section className="osp-process">
        <div className="wrap">
          <Reveal className="osp-head">
            <p className="osp-eyebrow dark">{c.processEyebrow}</p>
            <h2 className="osp-h2">{c.processTitle}</h2>
          </Reveal>
          <ol className="osp-steps">
            {c.steps.map(([title, body], i) => (
              <Reveal as="li" key={title} className="osp-step" delay={i * 90}>
                <span className="osp-step-num">{pad(i + 1)}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── FRANJA DE FOTOS ──────────────────── */}
      <div className="osp-strip" aria-label={t('spirit.collageAlt')}>
        {STRIP.map((n) => (
          <figure key={n}><img src={M(n)} alt={t('spirit.collageAlt')} loading="lazy" /></figure>
        ))}
      </div>

      {/* ── CIERRE ───────────────────────────── */}
      <section className="osp-close">
        <Reveal>
          <p className="osp-close-line">{c.closeLine}</p>
          <p className="osp-close-sub">
            {NOT_MADE_TO_FOLLOW.motto.map((l) => <span key={l}>{l}</span>)}
          </p>
          <div className="osp-cta">
            <Link className="btn btn-light btn-lg" to="/tienda">{c.closeCta}</Link>
            <Link className="btn btn-ghost btn-lg" to="/join">{c.closeJoin}</Link>
          </div>
          <button type="button" className="osp-design" onClick={openDesigner}>{c.design} →</button>
          <span className="brand-word osp-signature">Moon Safari Clothing</span>
        </Reveal>
      </section>
    </div>
  );
}
