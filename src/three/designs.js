// Traduce productos y diseños personalizados al formato del jockey 3D.
import { opt } from '../config/custom.js';

// Color real de la gamuza (muestreado de las fotos) y bordado real de cada modelo
export const PRODUCT_3D = {
  'the-romantic': { color: '#b8a88d', motif: 'rosa' },
  'the-outlaw': { color: '#2f3034', motif: 'bandana' },
  'the-king': { color: '#533934', motif: 'corona' },
  'the-cool': { color: '#563c36', motif: 'lentes' },
  'the-muse': { color: '#2b2c2e', motif: 'lazo' },
  'the-undercover': { color: '#533939', motif: 'gorro' },
  'the-wanderer': { color: '#5d5a3c', motif: 'trebol' },
};

// Solo The Outlaw tiene sus 4 vistas fotografiadas: es el único con giro 360° de fotos reales.
export function productDesign(p) {
  const m = p?.model3d || PRODUCT_3D[p?.slug];
  if (!m || m.motif !== 'bandana') return null;
  return { color: m.color, visor: m.color, emb: { src: `/img/emb/${m.motif}.webp`, kind: 'patch' }, thread: null, initials: '', original: m.motif === 'bandana' };
}

export function customDesign(d) {
  const color = opt.color(d).hex;
  const visor = d.visor === 'igual' ? color : opt.visor(d).hex;
  const animal = d.animal || 'conejo';
  const thread = d.thread === 'original' ? null : opt.thread(d).hex;
  const emb = animal === 'conejo'
    ? { src: `/img/emb/${d.motif && d.motif !== 'solo' ? d.motif : 'rosa'}.webp`, kind: 'patch' }
    : { src: `/img/emb/animal-${animal}.webp`, kind: 'patch' };
  // negro + bandana + hilo original = exactamente The Outlaw fotografiado
  const original = animal === 'conejo' && d.motif === 'bandana' && d.color === 'negro' && d.visor === 'igual' && !thread && !d.initials;
  return { color, visor, emb, thread, initials: d.initials || '', original };
}
