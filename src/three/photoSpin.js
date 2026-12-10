// Giro 360° con las 4 fotos reales del jockey (frente, costado, atrás, costado), usadas tal cual.
// Para otros colores (diseños de Luna) se re-tiñe la gamuza de las mismas fotos conservando su textura
// y se coloca el bordado real elegido en el frente.
export const VIEWS = ['front', 'left', 'back', 'right'];
const base = '/img/views/';
const imgCache = new Map();
const frameCache = new Map();
let metaP = null;

export function loadImage(src) {
  if (!imgCache.has(src)) imgCache.set(src, new Promise((res) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
  return imgCache.get(src);
}
export const frameMeta = () => (metaP ||= fetch(base + 'frames.json').then((r) => r.json()));

const hexToRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const toLin = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
const toSrgb = (v) => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); };
const isDark = (hex) => { const [r, g, b] = hexToRgb(hex); return 0.3 * r + 0.59 * g + 0.11 * b < 62; };

function retintPatch(img, threadHex) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  if (!threadHex) return c;
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data; const t = hexToRgb(threadHex);
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 8) continue;
    const r = p[i], g = p[i + 1], b = p[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
    if (sat < 0.22) { const L = (0.3 * r + 0.59 * g + 0.11 * b) / 255, k = Math.pow(L, 0.9) * 1.55; p[i] = Math.min(255, t[0] * k); p[i + 1] = Math.min(255, t[1] * k); p[i + 2] = Math.min(255, t[2] * k); }
  }
  x.putImageData(d, 0, 0); return c;
}

// Re-teñido de la gamuza: la foto es negra; su luminancia guarda el relieve y la luz reales.
function recolor(img, mask, crownHex, visorHex) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const tc = isDark(crownHex) ? null : hexToRgb(crownHex).map((v) => toLin[v]);
  const tv = isDark(visorHex) ? null : hexToRgb(visorHex).map((v) => toLin[v]);
  if (!tc && !tv) return c;
  const m = document.createElement('canvas'); m.width = img.width; m.height = img.height;
  const mx = m.getContext('2d', { willReadFrequently: true }); mx.drawImage(mask, 0, 0, m.width, m.height);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, q = mx.getImageData(0, 0, m.width, m.height).data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 4 || q[i] < 128) continue;
    const t = q[i + 1] > 128 ? tv : tc; if (!t) continue;
    const L = 0.2126 * toLin[p[i]] + 0.7152 * toLin[p[i + 1]] + 0.0722 * toLin[p[i + 2]];
    const f = Math.min(1.9, Math.max(0.4, Math.pow(L / 0.016, 0.48))) * 0.92;
    p[i] = toSrgb(t[0] * f); p[i + 1] = toSrgb(t[1] * f); p[i + 2] = toSrgb(t[2] * f);
  }
  x.putImageData(d, 0, 0); return c;
}

/** Devuelve los 4 cuadros (canvas o imagen) en orden frente, costado, atrás, costado. */
export function loadFrames(d) {
  const key = JSON.stringify(d || {});
  if (frameCache.has(key)) return frameCache.get(key);
  const p = (async () => {
    const meta = await frameMeta();
    if (!d || d.original) {
      const [frames, top, under] = await Promise.all([Promise.all(VIEWS.map((v) => loadImage(`${base}f-${v}.webp`))), loadImage(`${base}f-top.webp`), loadImage(`${base}f-under.webp`)]);
      return { meta, frames, top, under };
    }
    const frames = await Promise.all(VIEWS.map(async (v) => {
      const [img, mask] = await Promise.all([loadImage(`${base}f-${v}${v === 'back' ? '' : '-blank'}.webp`), loadImage(`${base}f-${v}-mask.png`)]);
      return recolor(img, mask, d.color, d.visor || d.color);
    }));
    const [W, H] = meta.size;
    const [ti, tm, ui, um] = await Promise.all([loadImage(`${base}f-top-blank.webp`), loadImage(`${base}f-top-mask.png`), loadImage(`${base}f-under.webp`), loadImage(`${base}f-under-mask.png`)]);
    const top = recolor(ti, tm, d.color, d.visor || d.color), under = recolor(ui, um, d.color, d.visor || d.color);
    if (d.emb?.src) {
      const emb = await loadImage(d.emb.src);
      if (emb) {
        const src = retintPatch(emb, d.thread && d.thread !== '#8f8f96' ? d.thread : null);
        const put = (cv, e, squash) => {
          const h = e.h * H, w = h * (emb.width / emb.height) / squash;
          const x = cv.getContext('2d');
          x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 3; x.shadowOffsetY = 1.5;
          x.drawImage(src, e.cx * W - w / 2, e.cy * H - h / 2, w, h); x.restore();
        };
        put(frames[0], meta.emb, 1);
        if (meta.top?.emb) put(top, meta.top.emb, 0.82);   // desde arriba el bordado se ve escorzado
      }
    }
    if (d.initials) {
      const x = frames[VIEWS.indexOf(meta.initials.frame)].getContext('2d');
      x.save(); x.translate(meta.initials.cx * W, meta.initials.cy * H); x.scale(0.8, 1.1);
      x.font = '700 40px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 2; x.fillStyle = d.thread || '#c9a24a'; x.fillText(d.initials, 0, 0); x.restore();
    }
    return { meta, frames, top, under };
  })();
  frameCache.set(key, p);
  return p;
}

/** Foto fija (frente) para miniaturas de la bolsa y tarjetas. */
export async function snapshot(d) {
  try {
    const { frames } = await loadFrames(d);
    const f = frames[0]; const c = document.createElement('canvas');
    // recorte centrado en el jockey del frente
    const sx = f.width * 0.22, sw = f.width * 0.56, sh = f.height;
    c.width = 420; c.height = Math.round(420 * sh / sw);
    c.getContext('2d').drawImage(f, sx, 0, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', 0.9);
  } catch { return null; }
}
