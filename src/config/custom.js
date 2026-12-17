// Opciones del creador de jockeys (deben coincidir con server/src/lib/custom.js)
export const SHAPES = [
  { id: 'curva', label: 'Curva clásica', desc: 'Visera curva, la de siempre' },
  { id: 'plana', label: 'Visera plana', desc: 'Estilo snapback urbano' },
  { id: 'trucker', label: 'Trucker', desc: 'Malla atrás, fresca y relajada' },
];
export const ANIMALS = [
  { id: 'conejo', label: 'Conejo', desc: 'El clásico Moon Safari' },
  { id: 'lobo', label: 'Lobo', desc: 'Aúlla a la luna', soon: true },   // aún no existe: quitar `soon` cuando lancen los lobos
  { id: 'pantera', label: 'Pantera', desc: 'Sigilo y elegancia' },
  { id: 'ciervo', label: 'Ciervo', desc: 'Nobleza' },
  { id: 'gorila', label: 'Gorila', desc: 'Fuerza tranquila' },
  { id: 'leon', label: 'León', desc: 'El rey' },
  { id: 'aguila', label: 'Águila', desc: 'Visión y libertad' },
  { id: 'zorro', label: 'Zorro', desc: 'Astucia' },
  { id: 'serpiente', label: 'Serpiente', desc: 'Misterio' },
];
// Animales que el cliente puede elegir hoy (los marcados `soon` quedan ocultos)
export const ANIMALS_ACTIVE = ANIMALS.filter((a) => !a.soon);

export const COLORS = [
  { id: 'negro', label: 'Negro', hex: '#2b2c2e' },
  { id: 'beige', label: 'Beige arena', hex: '#b8a88d' },
  { id: 'cafe', label: 'Café', hex: '#533934' },
  { id: 'oliva', label: 'Verde oliva', hex: '#5d5a3c' },
  { id: 'burdeo', label: 'Burdeo', hex: '#5e1f2a' },
  { id: 'hueso', label: 'Blanco hueso', hex: '#ece6da' },
  { id: 'marino', label: 'Azul marino', hex: '#1d2a44' },
  { id: 'gris', label: 'Gris piedra', hex: '#6d6a66' },
];
export const VISORS = [
  { id: 'igual', label: 'Mismo color' },
  { id: 'negro', label: 'Negra', hex: '#2b2c2e' },
  { id: 'beige', label: 'Beige', hex: '#b8a88d' },
  { id: 'cafe', label: 'Café', hex: '#533934' },
];
export const MOTIFS = [
  { id: 'rosa', label: 'Con rosa', desc: 'Romántico' },
  { id: 'bandana', label: 'Con bandana', desc: 'Rebelde' },
  { id: 'corona', label: 'Con corona', desc: 'Realeza' },
  { id: 'lentes', label: 'Con lentes', desc: 'Relajado' },
  { id: 'lazo', label: 'Con lazo', desc: 'Coqueto' },
  { id: 'gorro', label: 'Con gorro', desc: 'Misterioso' },
  { id: 'trebol', label: 'Con trébol', desc: 'De la suerte' },
];
export const THREADS = [
  { id: 'original', label: 'Colores originales', hex: '#8f8f96' },
  { id: 'gris', label: 'Gris plata', hex: '#a7a7ae' },
  { id: 'negro', label: 'Negro', hex: '#2a2a2e' },
  { id: 'blanco', label: 'Blanco', hex: '#efefef' },
  { id: 'dorado', label: 'Dorado', hex: '#c9a24a' },
];

export const DEFAULT_DESIGN = { shape: 'curva', animal: 'conejo', color: 'negro', visor: 'igual', motif: 'rosa', thread: 'original', initials: '' };

const find = (list, id) => list.find((x) => x.id === id) || list[0];
export const opt = { animal: (d) => find(ANIMALS, d.animal), shape: (d) => find(SHAPES, d.shape), color: (d) => find(COLORS, d.color), visor: (d) => find(VISORS, d.visor), motif: (d) => find(MOTIFS, d.motif), thread: (d) => find(THREADS, d.thread) };

export const embLabel = (d) => ((d.animal || 'conejo') === 'conejo' ? `Conejo ${opt.motif(d).label.toLowerCase()}` : opt.animal(d).label);
export function describe(d) {
  return `${opt.color(d).label}${d.visor !== 'igual' ? ` con visera ${opt.visor(d).label.toLowerCase()}` : ''} · ${embLabel(d)} · Hilo ${opt.thread(d).label.toLowerCase()}${d.initials ? ` · Iniciales "${d.initials}"` : ''}`;
}
export const designKey = (d) => `custom-${d.animal || 'conejo'}-${d.color}-${d.visor}-${d.motif}-${d.thread}-${d.initials || '_'}`;

// Colecciones del menú "The Collections". Para sumar una nueva (p. ej. Wolves), agrega una línea aquí.
export const COLLECTIONS = [
  { id: 'rabbits', label: 'Rabbits', to: '/tienda' },
];
