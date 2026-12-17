// Traduce productos y diseños personalizados al formato del jockey 3D.
import { opt } from '../config/custom.js';

// Color real de la gamuza (muestreado de las fotos) y bordado real de cada modelo
export const PRODUCT_3D = {
  'the-romantic': { color: '#b8a88d', motif: 'rosa' },
  'the-outlaw': { color: '#2f3034', motif: 'bandana' },
  'the-king': { color: '#d99894', motif: 'corona' },
  'the-cool': { color: '#b97a2c', motif: 'lentes' },
  'the-muse': { color: '#2b2c2e', motif: 'lazo' },
  'the-wanderer': { color: '#5d5a3c', motif: 'trebol' },
};

// Todos los productos del catálogo muestran el visor 3D con el modelo GLB.
// Bordado real de cada jockey, recortado de su foto frontal (scripts/emb3d.py → /img/emb3d)
// y color de la gamuza muestreado de la misma foto.
const EMB3D = {
  'the-romantic': ['romantic-beige-1', '#cbb08a'],
  'the-king': ['queen-rosa-1', '#da968d'],
  'the-cool': ['cool-mostaza-1', '#c4923f'],
  'the-muse': ['classy-negro-1', null],
  'the-undercover': ['illuminati-beige-1', '#cdb28a'],
  'the-illuminati-negro': ['illuminati-negro-1', null],
  'the-wanderer': ['wild-oliva-1', '#3c3e25'],
  'the-wild-negro': ['wild-negro-1', null],
  'the-lucky': ['lucky-negro-1', null],
  'the-undercover-negro': ['urban-negro-1', null],
  'the-undercover-oliva': ['urban-oliva-1', '#3f4029'],
  'the-outlaw-oliva': ['urban-bandana-oliva-1', '#434029'],
  'the-back': ['back-negro-1', null],
  'the-back-mostaza': ['back-mostaza-1', '#c4923f'],
  'the-back-rosa': ['back-rosa-1', '#db8885'],
};

export function productDesign(p) {
  if (!p) return null;
  let e = EMB3D[p.slug];
  if (!e) {   // producto nuevo: usa su primera foto de /img/negro si tiene recorte
    const f = (p.images || []).map((i) => i.match(/\/img\/negro\/(.+-1)\.webp$/)?.[1]).find(Boolean);
    const hit = f && Object.values(EMB3D).find((x) => x[0] === f);
    if (hit) e = hit;
  }
  if (!e) return null;
  const [key, color] = e;
  // color null = gamuza negra: se conserva la textura original del modelo
  return { color, visor: color, emb: { src: `/img/emb3d/${key}.webp`, normal: `/img/emb3d/${key}_n.webp` } };
}

export function customDesign(d) {
  const color = opt.color(d).hex;
  const visor = d.visor === 'igual' ? color : opt.visor(d).hex;
  const animal = d.animal || 'conejo';
  const thread = d.thread === 'original' ? null : opt.thread(d).hex;
  // Texturas con relieve generadas por scripts/motifs3d.py (mismo recorte que img/emb, ya encajado en el parche)
  const key = animal === 'conejo' ? (d.motif && d.motif !== 'solo' ? d.motif : 'rosa') : `animal-${animal}`;
  const emb = { src: `/img/emb3d/motif-${key}.webp`, normal: `/img/emb3d/motif-${key}_n.webp`, kind: 'patch' };
  // negro + bandana + hilo original = exactamente The Outlaw fotografiado
  const original = animal === 'conejo' && d.motif === 'bandana' && d.color === 'negro' && d.visor === 'igual' && !thread && !d.initials;
  return { color, visor, emb, thread, initials: d.initials || '', original };
}
