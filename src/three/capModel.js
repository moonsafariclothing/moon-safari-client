// Jockey 3D hecho con las 6 fotos reales de The Outlaw (frente, atrÃ¡s, costados, arriba y abajo).
// La forma sale de las siluetas reales (la planta exacta viene de la foto desde arriba) y la superficie
// se pinta proyectando cada foto segÃºn hacia dÃ³nde mira la tela. Para otros colores se re-tiÃ±e la
// gamuza conservando su relieve real y se coloca el bordado elegido.
import * as THREE from 'three';

const SCALE = 1.35, TOP = 1.0;
const imgCache = new Map();
let geoPromise = null;

export function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (!imgCache.has(src)) imgCache.set(src, new Promise((res) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
  return imgCache.get(src);
}
const hexToRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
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

function loadGeometry() {
  if (!geoPromise) {
    geoPromise = Promise.all([fetch('/img/views/cap.json').then((r) => r.json()), fetch('/img/views/cap.bin').then((r) => r.arrayBuffer())]).then(([meta, buf]) => {
      const n = meta.vertices;
      const pos = new Float32Array(buf, 0, n * 3);
      const part = new Float32Array(buf, n * 12, n).slice();
      const fuv = new Float32Array(buf, n * 16, n * 2).slice();
      const off = n * 24;
      const idx = meta.index32 ? new Uint32Array(buf, off, meta.indices) : new Uint16Array(buf, off, meta.indices);
      const g = new THREE.BufferGeometry();
      g.setAttribute('model', new THREE.BufferAttribute(pos.slice(), 3));
      g.setAttribute('part', new THREE.BufferAttribute(part, 1));
      g.setAttribute('fuv', new THREE.BufferAttribute(fuv, 2));
      const p = new Float32Array(pos.length);
      for (let i = 0; i < pos.length; i += 3) { p[i] = pos[i] * SCALE; p[i + 1] = TOP - pos[i + 1] * SCALE; p[i + 2] = pos[i + 2] * SCALE; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      g.setIndex(new THREE.BufferAttribute(idx.slice(), 1));
      g.computeVertexNormals(); g.computeBoundingSphere();
      return { geo: g, meta };
    });
  }
  return geoPromise;
}

// celdas del atlas (3 x 2): frente, atrÃ¡s, arriba / derecha, izquierda, abajo
const CELL = { front: [0, 0], back: [1, 0], top: [2, 0], right: [0, 1], left: [1, 1], under: [2, 1] };

async function buildAtlas(d, meta, size) {
  const original = !!d.original;
  const [atlas, mask] = await Promise.all([loadImage(`/img/views/atlas-${original ? 'orig' : 'blank'}.webp`), loadImage(`/img/views/mask-${original ? 'orig' : 'blank'}.webp`)]);
  const W = size, H = Math.round(size * 2 / 3);
  const col = document.createElement('canvas'); col.width = W; col.height = H;
  const msk = document.createElement('canvas'); msk.width = Math.min(1536, W); msk.height = Math.round(msk.width * 2 / 3);
  const c = col.getContext('2d'), m = msk.getContext('2d');
  c.drawImage(atlas, 0, 0, W, H); m.drawImage(mask, 0, 0, msk.width, msk.height);
  const cw = W / 3, ch = H / 2, mw = msk.width / 3, mh = msk.height / 2;
  const patch = async () => {
    const emb = d.emb?.src && await loadImage(d.emb.src); if (!emb) return null;
    return { src: retintPatch(emb, d.thread && d.thread !== '#8f8f96' ? d.thread : null), ar: emb.width / emb.height };
  };
  if (!original) {
    const p = await patch();
    if (p) {
      // e: centro y alto en coordenadas de la foto (0..1); photoAR = ancho/alto de la foto original
      const put = (cell, e, photoAR, squash) => {
        const [gx, gy] = CELL[cell];
        const h = e.h, w = (e.h * p.ar / photoAR) / squash;
        const x = gx * cw + (e.cx - w / 2) * cw, y = gy * ch + (e.cy - h / 2) * ch;
        c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = size / 900; c.shadowOffsetY = size / 1800;
        c.drawImage(p.src, x, y, w * cw, h * ch); c.restore();
        const t = document.createElement('canvas'); t.width = Math.max(1, Math.ceil(w * mw)); t.height = Math.max(1, Math.ceil(h * mh));
        const tx = t.getContext('2d'); tx.drawImage(p.src, 0, 0, t.width, t.height); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = '#000'; tx.fillRect(0, 0, t.width, t.height);
        m.drawImage(t, gx * mw + (e.cx - w / 2) * mw, gy * mh + (e.cy - h / 2) * mh);
      };
      put('front', meta.emb.front, 1083 / 1280, 1);
    }
  }
  if (d.initials) {
    const thread = d.thread || '#c9a24a';
    const draw = (ctx, w, h, fill) => {
      ctx.save(); ctx.translate(w * 0.235 / 3, h * 0.5 + h * 0.42 / 2); ctx.scale(0.75, 1.15);
      ctx.font = `700 ${Math.round(w * 0.02)}px Georgia, "Times New Roman", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (fill) { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 2; ctx.fillStyle = fill; } else ctx.fillStyle = '#000';
      ctx.fillText(d.initials, 0, 0); ctx.restore();
    };
    draw(c, W, H, thread); draw(m, msk.width, msk.height, null);
  }
  const map = new THREE.CanvasTexture(col); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const rec = new THREE.CanvasTexture(msk); rec.colorSpace = THREE.NoColorSpace;
  return { map, rec };
}

function photoMaterial(meta, tex, d) {
  const P = meta.proj; const v4 = (p) => new THREE.Vector4(p.cx, p.k, p.y0, p.kt);
  const lin = (hex) => new THREE.Color(hex);
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: tex.map }, rec: { value: tex.rec },
      pF: { value: v4(P.front) }, pB: { value: v4(P.back) }, pR: { value: v4(P.sideR) }, pL: { value: v4(P.sideL) }, pT: { value: v4(P.top) }, pU: { value: v4(P.under) },
      crown: { value: lin(d.color) }, visor: { value: lin(d.visor || d.color) },
      tintCrown: { value: isDark(d.color) ? 0 : 1 }, tintVisor: { value: isDark(d.visor || d.color) ? 0 : 1 },
      light: { value: 0 },
    },
    vertexShader: /* glsl */`
      attribute vec3 model; attribute float part; attribute vec2 fuv;
      varying vec3 vM; varying float vPart; varying vec2 vF; varying vec3 vN; varying vec3 vWN; varying vec3 vView;
      void main() {
        vM = model; vPart = part; vF = fuv; vN = normalize(normal);
        vWN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0); vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D map; uniform sampler2D rec;
      uniform vec4 pF, pB, pR, pL, pT, pU;
      uniform vec3 crown, visor; uniform float tintCrown, tintVisor, light;
      varying vec3 vM; varying float vPart; varying vec2 vF; varying vec3 vN; varying vec3 vWN; varying vec3 vView;
      vec2 cell(vec2 c, float u, float v) { vec2 uv = (c + vec2(clamp(u, 0.001, 0.999), clamp(v, 0.001, 0.999))) / vec2(3.0, 2.0); return vec2(uv.x, 1.0 - uv.y); }
      void main() {
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        float k = 5.0; float t = vM.y;
        // n en coordenadas de escena: y hacia arriba (el modelo guarda t hacia abajo)
        float wF = pow(max(n.z, 0.0), k), wB = pow(max(-n.z, 0.0), k), wR = pow(max(n.x, 0.0), k), wL = pow(max(-n.x, 0.0), k);
        float wT = pow(max(n.y, 0.0), k), wU = pow(max(-n.y, 0.0), k);
        // Fade out under projection on forward surfaces to avoid interior sweatband showing on exterior
        wU *= 1.0 - clamp((vM.z - 0.3) / 0.25, 0.0, 1.0);
        if (vPart > 0.5) wB = 0.0; // visera no usa foto trasera
        float sum = wF + wB + wR + wL + wT + wU + 1e-5;
        vec2 uF = vF.x >= 0.0 ? cell(vec2(0.0, 0.0), vF.x, vF.y) : cell(vec2(0.0, 0.0), pF.x + vM.x * pF.y, pF.z + t * pF.w);
        vec2 uB = cell(vec2(1.0, 0.0), pB.x - vM.x * pB.y, pB.z + t * pB.w);
        vec2 uT = cell(vec2(2.0, 0.0), pT.x + vM.x * pT.y, pT.z + vM.z * pT.w);
        vec2 uR = cell(vec2(0.0, 1.0), pR.x - vM.z * pR.y, pR.z + t * pR.w);
        vec2 uL = cell(vec2(1.0, 1.0), pL.x + vM.z * pL.y, pL.z + t * pL.w);
        vec2 uU = cell(vec2(2.0, 1.0), pU.x - vM.x * pU.y, pU.z + vM.z * pU.w);
        vec3 c = (texture2D(map, uF).rgb * wF + texture2D(map, uB).rgb * wB + texture2D(map, uR).rgb * wR + texture2D(map, uL).rgb * wL + texture2D(map, uT).rgb * wT + texture2D(map, uU).rgb * wU) / sum;
        float r = (texture2D(rec, uF).r * wF + texture2D(rec, uB).r * wB + texture2D(rec, uR).r * wR + texture2D(rec, uL).r * wL + texture2D(rec, uT).r * wT + texture2D(rec, uU).r * wU) / sum;
        bool isVisor = vPart > 0.5;
        vec3 tint = isVisor ? visor : crown; float doTint = isVisor ? tintVisor : tintCrown;
        float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float f = clamp(pow(L / 0.016, 0.48), 0.4, 1.9);
        c = mix(c, tint * f * 0.92, r * doTint);
        // brillo suave de borde para dar volumen al girar (sobre fondo oscuro un poco mÃ¡s)
        float fres = pow(1.0 - max(dot(normalize(vWN), normalize(vView)), 0.0), 3.0);
        c += fres * (0.004 + light * 0.02) * (0.4 + L * 20.0);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide, toneMapped: false,
  });
}

/** d = { color, visor, emb: { src }, thread, initials, original } */
export async function buildCap(d, opts = {}) {
  const { geo, meta } = await loadGeometry();
  const tex = await buildAtlas(d, meta, opts.size || 3072);
  const mat = photoMaterial(meta, tex, d);
  if (opts.dark) mat.uniforms.light.value = 1;
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo, mat); g.add(mesh);
  // centrar el giro en el centro real del jockey (copa + visera)
  g.position.set(0, -0.25, -0.3);
  g.userData.dispose = () => { tex.map.dispose(); tex.rec.dispose(); mat.dispose(); };
  return g;
}
