/**
 * Los 9 personajes oficiales de Moon Safari (textos entregados por la marca, dic 2026).
 * Usado en Our Spirit y Join the Safari. `slug` = producto en /jockey/:slug.
 */
export const CHARACTERS = [
  {
    n: 1, name: 'The Romantic', slug: 'the-romantic', img: '/img/negro/romantic-beige-1.webp', color: '#d8c3a0',
    es: { head: 'Ama sin miedo.', body: 'Porque hasta las almas más salvajes tienen un lado romántico. Representa la sensibilidad, la pasión y la valentía de expresar lo que sentimos. Un diseño para quienes encuentran belleza en lo inesperado y hacen de su autenticidad su mayor fortaleza.' },
    en: { head: 'Love without fear.', body: 'Even the wildest souls have a romantic side. The Romantic embodies sensitivity, passion, and the courage to express our feelings. Designed for those who find beauty in the unexpected and make authenticity their greatest strength.' },
    motto: 'Love deeply. Live freely. Stay wild.',
  },
  {
    n: 2, name: 'The Cool', slug: 'the-cool', img: '/img/negro/cool-mostaza-1.webp', color: '#c8872e',
    es: { head: 'El estilo no se fuerza, nace contigo.', body: 'Representa la confianza de quienes no necesitan demostrar nada a nadie. Su conejo con lentes transmite seguridad, sofisticación y una actitud naturalmente relajada. Un diseño para quienes viven bajo sus propias reglas.' },
    en: { head: 'Style isn’t forced. It comes naturally.', body: 'The Cool represents the confidence of those who have nothing to prove. Its sunglasses-wearing rabbit embodies sophistication, self-assurance, and an effortlessly relaxed attitude. Designed for those who live by their own rules.' },
    motto: 'Own your style. Follow your rhythm. Stay cool.',
  },
  {
    n: 3, name: 'The Street', slug: 'the-outlaw-oliva', img: '/img/negro/urban-bandana-oliva-1.webp', color: '#5b5a35',
    es: { head: 'Nacido para destacar, no para encajar.', body: 'Inspirado en la cultura urbana, la rebeldía y la libertad de expresión. Su conejo con bandana representa a quienes no siguen tendencias, sino que crean su propio estilo. Una combinación de carácter, personalidad y actitud callejera.' },
    en: { head: 'Born to stand out, not to fit in.', body: 'Inspired by urban culture, rebellion, and freedom of expression. Its bandana-wearing rabbit represents those who don’t follow trends but create their own. A bold combination of character, individuality, and street attitude.' },
    motto: 'Never follow the crowd.',
  },
  {
    n: 4, name: 'The Urban', slug: 'the-undercover-negro', img: '/img/negro/urban-negro-1.webp', color: '#111111',
    es: { head: 'La ciudad es tu territorio.', body: 'Representa a quienes encuentran inspiración en las calles, disfrutan de la independencia y convierten cada día en una nueva aventura. Una expresión de carácter urbano, autenticidad y libertad.' },
    en: { head: 'The city is your territory.', body: 'The Urban represents those who find inspiration in the streets, embrace independence, and turn every day into a new adventure. An expression of urban character, authenticity, and freedom.' },
    motto: 'Own the streets.',
  },
  {
    n: 5, name: 'The Classy', slug: 'the-muse', img: '/img/negro/classy-negro-1.webp', color: '#111111',
    es: { head: 'Elegancia con alma rebelde.', body: 'Inspirado en el glamour clásico de los años 50, combina feminidad, sofisticación y una personalidad que desafía lo convencional. Su coneja con lazo rojo representa a quienes entienden que la verdadera elegancia comienza con la confianza en uno mismo.' },
    en: { head: 'Elegance with a rebellious soul.', body: 'Inspired by the timeless glamour of the 1950s, The Classy combines femininity, sophistication, and a personality that challenges convention. Its red-bow rabbit represents those who understand that true elegance begins with self-confidence.' },
    motto: 'Stay classy. Stay bold. Stay untamed.',
  },
  {
    n: 6, name: 'The Wild', slug: 'the-wanderer', img: '/img/negro/wild-oliva-1.webp', color: '#5b5a35',
    es: { head: 'Nacido para ser libre.', body: 'Una conexión con nuestros instintos, la naturaleza y el deseo de explorar sin límites. Creado para quienes prefieren las experiencias a las posesiones y nunca renuncian a su espíritu aventurero.' },
    en: { head: 'Born to be free.', body: 'A connection to our instincts, nature, and the desire to explore without limits. Created for those who value experiences over possessions and never surrender their adventurous spirit.' },
    motto: 'Born to be free.',
  },
  {
    n: 7, name: 'The Illuminati', slug: 'the-undercover', img: '/img/negro/illuminati-beige-1.webp', color: '#d8c3a0',
    es: { head: 'Más allá de lo visible.', body: 'Inspirado en el misterio, la intuición y la búsqueda del conocimiento. Representa a quienes cuestionan lo establecido, observan más allá de las apariencias y se atreven a descubrir lo desconocido.' },
    en: { head: 'Beyond what meets the eye.', body: 'Inspired by mystery, intuition, and the pursuit of knowledge. The Illuminati represents those who question convention, look beyond appearances, and dare to discover the unknown.' },
    motto: 'See beyond the ordinary.',
  },
  {
    n: 8, name: 'The Back', slug: 'the-back', img: '/img/negro/back-negro-1.webp', color: '#111111',
    es: { head: 'Sigue tu propio camino.', body: 'No necesitas mirar atrás para saber quién eres. The Back representa la independencia, la determinación y la libertad de avanzar sin buscar la aprobación de los demás. Un diseño para quienes tienen claro que su destino les pertenece.' },
    en: { head: 'Follow your own path.', body: 'You don’t need to look back to know who you are. The Back represents independence, determination, and the freedom to move forward without seeking approval. Designed for those who know their destiny belongs to them.' },
    motto: 'Follow your own path.',
  },
  {
    n: 9, name: 'The Queen', slug: 'the-king', img: '/img/negro/queen-rosa-1.webp', color: '#e3a09c',
    es: { head: 'Conoce tu valor.', body: 'Elegante, segura e independiente. The Queen representa a quienes conocen su verdadero valor y no necesitan una corona para demostrarlo. Una declaración de confianza, carácter y poder personal.' },
    en: { head: 'Know your worth.', body: 'Elegant, confident, and independent. The Queen represents those who recognize their true worth and don’t need a crown to prove it. A statement of confidence, character, and personal power.' },
    motto: 'Know your worth. Own your crown.',
  },
];

export const NOT_MADE_TO_FOLLOW = {
  title: 'Moon Safari — Not made to follow.',
  es: 'Cada personaje representa una personalidad, una actitud y una manera diferente de experimentar la vida. No queremos que las personas simplemente elijan un gorro por su apariencia, sino que encuentren un diseño con el que se identifiquen.',
  en: 'Each character represents a personality, an attitude and a different way of experiencing life. We don’t want people to simply choose a cap for its looks, but to find a design they truly identify with.',
  motto: ['Trust your instincts.', 'Embrace the unknown.', 'Follow your own path.'],
};

/** Personaje oficial de un producto (o de su diseño base, si es una variante de color). */
export function characterFor(p) {
  if (!p) return null;
  const fam = p.variantOf || p.slug;
  return CHARACTERS.find((c) => c.slug === fam || c.slug === p.slug) || (fam === 'the-outlaw' ? CHARACTERS[2] : null);
}
