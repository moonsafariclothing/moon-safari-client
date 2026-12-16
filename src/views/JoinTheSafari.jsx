import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Reveal } from '../components/UI.jsx';

/* Respaldo de la versión anterior: /_respaldo-join-2026-12/JoinTheSafari.jsx */

const M = (n) => `/img%20modelo/modelo%20(${n}).jpeg`;
const openDesigner = () => window.dispatchEvent(new Event('ms:designer'));

const POSTS = [
  {
    id: 1,
    img: '/img/catalogo/romantic-beige-1.webp',
    cat: 'process',
    category: { es: 'Proceso', en: 'Process' },
    title: { es: 'El bordado que nos define', en: 'The embroidery that defines us' },
    excerpt: { es: 'Cada puntada es una decisión. El bordado 3D de alta densidad que eleva nuestros diseños del tejido no es un accidente — es el corazón de Moon Safari.', en: 'Every stitch is a decision. The high-density 3D embroidery that raises our designs from the fabric is no accident — it is the heart of Moon Safari.' },
    date: { es: 'Diciembre 2026', en: 'December 2026' },
    read: 4,
    cta: { label: { es: 'Ver los bordados', en: 'See the embroidery' }, to: '/tienda' },
  },
  {
    id: 2,
    img: '/img/catalogo/street-oliva-1.webp',
    cat: 'philosophy',
    category: { es: 'Filosofía', en: 'Philosophy' },
    title: { es: 'Stay Wild: más que un slogan', en: 'Stay Wild: more than a slogan' },
    excerpt: { es: 'No somos una marca de gorras. Somos una invitación a vivir con más intensidad, a amar sin filtros, a moverse por el mundo con la cabeza bien puesta.', en: "We're not a cap brand. We're an invitation to live with more intensity, to love without filters, to move through the world with your head held high." },
    date: { es: 'Noviembre 2026', en: 'November 2026' },
    read: 3,
    cta: { label: { es: 'Our Spirit', en: 'Our Spirit' }, to: '/spirit' },
  },
  {
    id: 3,
    img: '/img/emb/animal-conejo.webp',
    contain: true,
    cat: 'story',
    category: { es: 'Historia', en: 'Story' },
    title: { es: 'Conoce a Luna, la conejita diseñadora', en: 'Meet Luna, our designer rabbit' },
    excerpt: { es: 'Luna nació para ayudarte a crear tu jockey único. Ella entiende de color, de hilo y de lo que hace latir más fuerte un diseño bordado.', en: 'Luna was born to help you create your unique cap. She understands color, thread, and what makes an embroidered design truly come alive.' },
    date: { es: 'Octubre 2026', en: 'October 2026' },
    read: 2,
    cta: { label: { es: 'Diseña con Luna', en: 'Design with Luna' }, action: openDesigner },
  },
  {
    id: 4,
    img: '/img/catalogo/wild-negro-1.webp',
    cat: 'inspiration',
    category: { es: 'Inspiración', en: 'Inspiration' },
    title: { es: '¿Qué animal eres tú?', en: 'Which animal are you?' },
    excerpt: { es: 'El conejo que ama. El lobo que ruge en silencio. El León que reina. Cada animal de Moon Safari es un arquetipo — ¿cuál te llama?', en: 'The rabbit who loves. The wolf who roars in silence. The lion who reigns. Each Moon Safari animal is an archetype — which one calls to you?' },
    date: { es: 'Octubre 2026', en: 'October 2026' },
    read: 3,
    cta: { label: { es: 'Descúbrelo', en: 'Find out' }, href: '#arquetipos' },
  },
  {
    id: 5,
    img: '/img/catalogo/lucky-negro-1.webp',
    cat: 'style',
    category: { es: 'Estilo', en: 'Style' },
    title: { es: 'Cómo llevar tu Moon Safari', en: 'How to wear your Moon Safari' },
    excerpt: { es: 'El jockey perfecto eleva cualquier look. Aquí van nuestras ideas para usar el tuyo — desde el streetwear más relajado hasta una noche de salida.', en: 'The perfect cap elevates any look. Here are our ideas for wearing yours — from the most relaxed streetwear to a night out.' },
    date: { es: 'Septiembre 2026', en: 'September 2026' },
    read: 5,
    cta: { label: { es: 'Ver la colección', en: 'View collection' }, to: '/tienda' },
  },
  {
    id: 6,
    img: '/img/catalogo/back-negro-1.webp',
    cat: 'origin',
    category: { es: 'Origen', en: 'Origin' },
    title: { es: 'Hecho con intención, despachado con amor', en: 'Made with intention, shipped with love' },
    excerpt: { es: 'Cada jockey Moon Safari pasa por nuestras manos antes de llegar a las tuyas. Producción a pedido, sin excedentes, con la calidad como única velocidad posible.', en: 'Every Moon Safari cap passes through our hands before it reaches yours. Made-to-order production, no excess, with quality as the only possible speed.' },
    date: { es: 'Agosto 2026', en: 'August 2026' },
    read: 3,
    cta: { label: { es: 'Sigue tu pedido', en: 'Track your order' }, to: '/seguimiento' },
  },
];

const FILTERS = [
  { id: 'all', es: 'Todo', en: 'All' },
  { id: 'process', es: 'Proceso', en: 'Process' },
  { id: 'philosophy', es: 'Filosofía', en: 'Philosophy' },
  { id: 'story', es: 'Historia', en: 'Story' },
  { id: 'inspiration', es: 'Inspiración', en: 'Inspiration' },
  { id: 'style', es: 'Estilo', en: 'Style' },
  { id: 'origin', es: 'Origen', en: 'Origin' },
];

const TAGLINES = {
  es: ['Stay Wild', 'Ama sin miedo', 'Nunca sigas a la multitud', 'Naciste para reinar', 'Nacido para ser libre', 'La suerte se construye'],
  en: ['Stay Wild', 'Love fearlessly', 'Never follow the crowd', 'Born to reign', 'Born to be free', 'Luck is built'],
};

const ANIMALS = [
  { id: 'conejo', es: ['El Conejo', 'Ama sin miedo.'], en: ['The Rabbit', 'Loves fearlessly.'] },
  { id: 'lobo', es: ['El Lobo', 'Ruge en silencio.'], en: ['The Wolf', 'Roars in silence.'] },
  { id: 'leon', es: ['El León', 'Nació para reinar.'], en: ['The Lion', 'Born to reign.'] },
  { id: 'aguila', es: ['El Águila', 'Mira más alto.'], en: ['The Eagle', 'Looks higher.'] },
  { id: 'pantera', es: ['La Pantera', 'Elegancia en la sombra.'], en: ['The Panther', 'Elegance in the shadows.'] },
  { id: 'zorro', es: ['El Zorro', 'Sigue su instinto.'], en: ['The Fox', 'Follows its instinct.'] },
  { id: 'ciervo', es: ['El Ciervo', 'Libre por naturaleza.'], en: ['The Deer', 'Free by nature.'] },
  { id: 'gorila', es: ['El Gorila', 'Fuerza tranquila.'], en: ['The Gorilla', 'Quiet strength.'] },
  { id: 'serpiente', es: ['La Serpiente', 'Se transforma.'], en: ['The Snake', 'Transforms.'] },
];

const GALLERY = [2, 25, 30, 18, 33, 13, 28, 37, 20, 35];

const COPY = {
  es: {
    heroEyebrow: 'Comunidad · Moon Safari',
    stats: [['3D', 'Bordado de alta densidad'], ['1 a 1', 'Producción a pedido'], ['Chile', 'Despacho a todo el país']],
    journalEyebrow: 'Diario del Safari',
    journalTitle: 'Historias detrás de cada puntada.',
    featured: 'Destacado',
    minutes: 'min de lectura',
    empty: 'Aún no hay historias en esta categoría.',
    archEyebrow: 'Arquetipos',
    archTitle: '¿Qué animal eres tú?',
    archSub: 'Nueve bordados, nueve maneras de moverse por el mundo. Elige el tuyo.',
    archCta: 'Encuentra tu jockey',
    galleryEyebrow: '#MoonSafari',
    galleryTitle: 'La tribu, en la calle.',
    gallerySub: 'Así viven el safari quienes ya lo llevan puesto.',
  },
  en: {
    heroEyebrow: 'Community · Moon Safari',
    stats: [['3D', 'High-density embroidery'], ['1 by 1', 'Made to order'], ['Chile', 'Nationwide shipping']],
    journalEyebrow: 'Safari Journal',
    journalTitle: 'Stories behind every stitch.',
    featured: 'Featured',
    minutes: 'min read',
    empty: 'No stories in this category yet.',
    archEyebrow: 'Archetypes',
    archTitle: 'Which animal are you?',
    archSub: 'Nine embroideries, nine ways to move through the world. Pick yours.',
    archCta: 'Find your cap',
    galleryEyebrow: '#MoonSafari',
    galleryTitle: 'The tribe, on the street.',
    gallerySub: 'This is how the safari looks on those who already wear it.',
  },
};

function PostCta({ cta, lang }) {
  const label = <>{cta.label[lang]} <span aria-hidden="true">→</span></>;
  if (cta.action) return <button type="button" className="jts-link" onClick={cta.action}>{label}</button>;
  if (cta.href) return <a className="jts-link" href={cta.href}>{label}</a>;
  return <Link className="jts-link" to={cta.to}>{label}</Link>;
}

export default function JoinTheSafari() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('en') ? 'en' : 'es';
  const c = COPY[lang];
  const [filter, setFilter] = useState('all');

  const posts = useMemo(() => (filter === 'all' ? POSTS : POSTS.filter((p) => p.cat === filter)), [filter]);
  const [featured, ...rest] = posts;
  const num = (p) => String(POSTS.indexOf(p) + 1).padStart(2, '0');
  const tags = TAGLINES[lang];

  return (
    <div className="jts">
      {/* ── HERO ─────────────────────────────── */}
      <section className="jts-hero">
        <div className="jts-hero-copy">
          <Reveal>
            <p className="jts-eyebrow">{c.heroEyebrow}</p>
            <h1 className="jts-title">Join the <em>Safari.</em></h1>
            <p className="jts-hero-sub">{t('blog.sub')}</p>
            <div className="jts-hero-cta">
              <Link className="btn btn-light btn-lg" to="/tienda">{t('blog.ctaBtn')}</Link>
              <button type="button" className="btn btn-ghost btn-lg" onClick={openDesigner}>{t('blog.ctaDesign')}</button>
            </div>
            <dl className="jts-stats">
              {c.stats.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </Reveal>
        </div>
        <div className="jts-hero-stack" aria-hidden="true">
          <figure className="jts-ph jts-ph-a"><img src={M(5)} alt="" fetchpriority="high" /></figure>
          <figure className="jts-ph jts-ph-b"><img src={M(25)} alt="" loading="eager" /></figure>
          <figure className="jts-ph jts-ph-c"><img src={M(29)} alt="" loading="eager" /></figure>
        </div>
      </section>

      {/* ── MARQUEE ──────────────────────────── */}
      <div className="jts-marquee" aria-hidden="true">
        <div className="jts-marquee-track">
          {[...tags, ...tags].map((txt, i) => (
            <span key={i}>{txt}<i>✦</i></span>
          ))}
        </div>
      </div>

      {/* ── DIARIO ───────────────────────────── */}
      <section className="jts-journal wrap">
        <header className="jts-head">
          <Reveal>
            <p className="jts-eyebrow dark">{c.journalEyebrow}</p>
            <h2 className="jts-h2">{c.journalTitle}</h2>
          </Reveal>
          <div className="jts-filters" role="tablist" aria-label={c.journalEyebrow}>
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                className={`chip ${filter === f.id ? 'on' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f[lang]}
              </button>
            ))}
          </div>
        </header>

        {!featured && <p className="muted jts-empty">{c.empty}</p>}

        {featured && (
          <article className="jts-feature" key={`f-${featured.id}`}>
            <div className={`jts-feature-img ${featured.contain ? 'contain' : ''}`}>
              <img src={featured.img} alt={featured.title[lang]} />
              <span className="jts-num">{num(featured)}</span>
            </div>
            <div className="jts-feature-body">
              <p className="jts-meta">
                {filter === 'all' && <span className="jts-badge">{c.featured}</span>}
                <span>{featured.category[lang]}</span>
              </p>
              <h3 className="jts-feature-title">{featured.title[lang]}</h3>
              <p className="jts-feature-text">{featured.excerpt[lang]}</p>
              <p className="jts-date">{featured.date[lang]} · {featured.read} {c.minutes}</p>
              <PostCta cta={featured.cta} lang={lang} />
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <div className="jts-grid">
            {rest.map((post, i) => (
              <Reveal as="article" key={post.id} className="jts-card" delay={i * 80}>
                <div className={`jts-card-img ${post.contain ? 'contain' : ''}`}>
                  <img src={post.img} alt={post.title[lang]} loading="lazy" />
                  <span className="jts-num sm">{num(post)}</span>
                </div>
                <p className="jts-meta"><span>{post.category[lang]}</span><span className="muted">· {post.read} {c.minutes}</span></p>
                <h3 className="jts-card-title">{post.title[lang]}</h3>
                <p className="jts-card-text">{post.excerpt[lang]}</p>
                <div className="jts-card-foot">
                  <span className="jts-date">{post.date[lang]}</span>
                  <PostCta cta={post.cta} lang={lang} />
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* ── ARQUETIPOS ───────────────────────── */}
      <section className="jts-arch" id="arquetipos">
        <div className="wrap">
          <Reveal className="jts-arch-head">
            <p className="jts-eyebrow">{c.archEyebrow}</p>
            <h2 className="jts-h2 light">{c.archTitle}</h2>
            <p className="jts-arch-sub">{c.archSub}</p>
          </Reveal>
        </div>
        <div className="jts-arch-row">
          {ANIMALS.map((a) => (
            <Link key={a.id} to="/tienda" className="jts-animal">
              <div className="jts-animal-img"><img src={`/img/emb/animal-${a.id}.webp`} alt="" loading="lazy" /></div>
              <strong>{a[lang][0]}</strong>
              <span>{a[lang][1]}</span>
            </Link>
          ))}
        </div>
        <div className="wrap jts-arch-cta">
          <Link className="btn btn-light btn-lg" to="/tienda">{c.archCta}</Link>
        </div>
      </section>

      {/* ── GALERÍA COMUNIDAD ────────────────── */}
      <section className="jts-gallery-sec wrap">
        <Reveal className="jts-head single">
          <p className="jts-eyebrow dark">{c.galleryEyebrow}</p>
          <h2 className="jts-h2">{c.galleryTitle}</h2>
          <p className="jts-gallery-sub">{c.gallerySub}</p>
        </Reveal>
        <div className="jts-gallery">
          {GALLERY.map((n, i) => (
            <figure key={n} className={`jts-g jts-g-${i}`}>
              <img src={M(n)} alt={`Moon Safari — comunidad ${i + 1}`} loading="lazy" />
            </figure>
          ))}
        </div>
      </section>

      {/* ── CIERRE ───────────────────────────── */}
      <section className="jts-close">
        <img className="jts-close-bg" src={M(39)} alt="" loading="lazy" aria-hidden="true" />
        <Reveal className="jts-close-inner">
          <span className="brand-word">Safari</span>
          <p className="jts-close-title" dangerouslySetInnerHTML={{ __html: t('blog.ctaHeadline') }} />
          <p className="jts-close-sub">{t('blog.ctaSub')}</p>
          <div className="jts-hero-cta center">
            <Link className="btn btn-light btn-lg" to="/tienda">{t('blog.ctaBtn')}</Link>
            <button type="button" className="btn btn-ghost btn-lg" onClick={openDesigner}>{t('blog.ctaDesign')}</button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
