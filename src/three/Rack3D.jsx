import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { loadImage } from './photoSpin.js';
import { productDesign } from './designs.js';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Jockey 3D base (mismo modelo de Blender que el carrusel): gamuza neutra que se tiñe por producto,
// parche genérico donde va el bordado de cada modelo y origen en el centro del botón (de ahí cuelga).
const BASE_URL = '/models/gorra_base.glb';
let baseP = null;
const loadBase = () => (baseP ||= new GLTFLoader().loadAsync(BASE_URL).then((g) => g.scene).catch(() => null));

const S = 6.6;                      // escala del jockey (metros reales -> unidades de la escena)
const TILT = THREE.MathUtils.degToRad(-14);   // cuelga inclinado, mostrando el bordado
const RING_Y = 1.55;                // altura del aro
const BTN_Y = 0.92;                 // centro del botón (punta del gancho)
const PATCH_ASPECT = 0.080 / 0.100; // ancho/alto del parche en el modelo

// Color de gamuza de cada jockey, ajustado contra las fotos reales del catálogo (tal como se ven, no el promedio en sombra)
const RACK_COLORS = {
  'the-romantic': '#c4a47c', 'the-king': '#e0938a', 'the-cool': '#c47a32', 'the-muse': '#272628',
  'the-lucky': '#2a292b', 'the-undercover-negro': '#2b2b2d', 'the-outlaw': '#2b2b2d',
  'the-undercover-oliva': '#5c5b3c', 'the-outlaw-oliva': '#5f5a3e', 'the-wanderer': '#5e5b3e',
  'the-undercover': '#c4a47c', 'the-back': '#2a292b',
};
const SAT = 1.0;                    // ajuste de saturación global (1 = tal cual)

const embCache = new Map();
// src: textura del bordado real de cada jockey (/img/emb3d, la misma del visor de la ficha)
function embTexture(src, srgb = true) {
  if (!embCache.has(src)) {
    const t = new THREE.TextureLoader().load(src, (tx) => {
      const ia = tx.image.width / tx.image.height; const f = ia / PATCH_ASPECT;   // fracción del ancho que ocupa el bordado
      tx.repeat.set(1 / f, 1); tx.offset.set(-(1 - f) / (2 * f), 0); tx.needsUpdate = true;
    });
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = false; t.anisotropy = 4;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    embCache.set(src, t);
  }
  return embCache.get(src);
}

// Materiales por producto: gamuza y pespunte teñidos con el color real; parche con su bordado.
function dressCap(cap, design, slug) {
  const own = [];
  const col = new THREE.Color(RACK_COLORS[slug] || design.color || '#2a292b');   // color null = gamuza negra
  const hsl = {}; col.getHSL(hsl); col.setHSL(hsl.h, Math.min(1, hsl.s * SAT), hsl.l);
  const thread = col.clone().multiplyScalar(1.7).addScalar(0.015);
  const memo = new Map();
  cap.traverse((o) => {
    if (!o.isMesh) return;
    const src = o.material; const name = src.name || '';
    if (name === 'Sticker') { o.visible = false; return; }   // sin sticker en la visera
    if (!memo.has(src)) {
      let m = src;
      if (name.startsWith('Gamuza')) {
        m = src.clone(); m.color = col.clone();
        if ('sheenColor' in m) { m.sheenColor = col.clone().multiplyScalar(0.9).addScalar(0.02); m.sheen = 0.35; }
      } else if (name.startsWith('Pespunte')) {
        m = src.clone(); m.color = thread.clone();
      } else if (name === 'Parche') {
        const e = design.emb || {};
        m = new THREE.MeshStandardMaterial({ map: embTexture(e.src), normalMap: e.normal ? embTexture(e.normal, false) : null, color: new THREE.Color(0.85, 0.85, 0.85), alphaTest: 0.55, roughness: 0.72, side: THREE.FrontSide });
        m.polygonOffset = true; m.polygonOffsetFactor = -2;
      }
      if (m !== src) own.push(m);
      memo.set(src, m);
    }
    o.material = memo.get(src);
  });
  return own;
}

/** Perchero 3D: aro dorado que gira; cada jockey es el modelo 3D en su color, colgado de una pinza en el botón. */
export default function Rack3D({ products, onFront, onOpen, command }) {
  const host = useRef(null);
  const st = useRef(null);
  const [ready, setReady] = useState(false);
  const items = products.filter((p) => p.cutout || productDesign(p));
  const n = items.length;

  useEffect(() => {
    const el = host.current; if (!el || !n) return;
    let renderer, alive = true;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.85;   // Neutral conserva la saturación real de los colores
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer); const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex; scene.environmentIntensity = 0.5;
    const key = new THREE.DirectionalLight('#fff', 2.2); key.position.set(3, 5, 6); scene.add(key);
    const warm = new THREE.DirectionalLight('#f1e8da', 0.8); warm.position.set(-4, 3, -4); scene.add(warm);   // contraluz casi neutro: no tiñe la gamuza
    scene.add(new THREE.HemisphereLight('#fff', '#222', 0.35));
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const R = 3.5;
    const world = new THREE.Group(); scene.add(world);
    const gold = new THREE.MeshStandardMaterial({ color: '#c8a865', metalness: 1, roughness: 0.28 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.035, 16, 200), gold); ring.rotation.x = Math.PI / 2; ring.position.y = RING_Y; world.add(ring);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.35, 24), gold); pole.position.y = -0.625; scene.add(pole);
    for (let k = 0; k < 2; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2 * R, 12), gold); sp.rotation.z = Math.PI / 2; sp.rotation.y = (k * Math.PI) / 2; sp.position.y = RING_Y; world.add(sp); }
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.08, 64), new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.6, metalness: 0.3 })); base.position.y = -2.8; scene.add(base);

    // geometría del gancho, compartida por todos
    const btnTop = BTN_Y + 0.0040 * S;
    const rodGeo = new THREE.CylinderGeometry(0.018, 0.018, RING_Y - btnTop, 10);
    const clipGeo = new THREE.TorusGeometry(0.0118, 0.0021, 10, 40);     // en unidades del jockey (se escala con él)
    const capGeo = new THREE.SphereGeometry(0.0042, 20, 10);
    const owned = [];

    const holders = []; const caps = [];
    items.forEach((p, i) => {
      const a = (i / n) * Math.PI * 2;
      const h = new THREE.Group(); h.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); h.rotation.y = a; world.add(h);
      const rod = new THREE.Mesh(rodGeo, gold); rod.position.y = (RING_Y + btnTop) / 2; h.add(rod);
      const pivot = new THREE.Group(); pivot.position.y = BTN_Y; h.add(pivot);            // punto de giro = botón
      holders.push({ h, pivot, a, p });
    });

    const done = (i) => { holders[i].ok = true; if (alive && holders.every((o) => o.ok)) setReady(true); };
    const photoFallback = (i) => {           // si el modelo 3D no carga, usa la foto recortada como antes
      const o = holders[i];
      loadImage(o.p.cutout).then((img) => {
        if (img && alive) {
          const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
          const H = 1.25; const m = new THREE.Mesh(new THREE.PlaneGeometry(H * img.width / img.height, H), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.08, toneMapped: false }));
          m.position.y = -H / 2 + 0.05; m.userData.slug = o.p.slug; m.userData.dispose = () => { m.geometry.dispose(); t.dispose(); m.material.dispose(); };
          o.pivot.add(m); caps.push(m);
        }
        done(i);
      });
    };

    loadBase().then((baseScene) => {
      if (!alive) return;
      holders.forEach((o, i) => {
        const design = productDesign(o.p);
        if (!baseScene || !design) return photoFallback(i);
        const cap = new THREE.Group(); cap.scale.setScalar(S); cap.rotation.x = TILT; cap.userData.slug = o.p.slug;
        const model = baseScene.clone(true); cap.add(model);
        owned.push(...dressCap(model, design, o.p.slug));
        const clip = new THREE.Mesh(clipGeo, gold); clip.rotation.x = Math.PI / 2; clip.position.y = -0.0012; cap.add(clip);
        const top = new THREE.Mesh(capGeo, gold); top.scale.set(1, 0.6, 1); top.position.y = 0.0046; cap.add(top);
        o.pivot.add(cap); caps.push(cap);
        done(i);
      });
    });

    const s = st.current = { rot: 0, target: 0, drag: false, x: 0, base: 0, moved: 0, idle: 0, hover: false, visible: true, step: (Math.PI * 2) / n, front: -1 };
    const fit = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.set(0, 1.6, w / h < 0.8 ? 14 : 10.8); camera.lookAt(0, 0.1, 0); camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(fit); ro.observe(el); fit();
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; }, { threshold: 0.01 }); io.observe(el);

    let raf, prev = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - prev); prev = now; if (!s.visible) return;
      if (!s.drag) {
        if (!s.hover && !reduced()) { s.idle += dt; if (s.idle > 3600) { s.idle = 0; s.target -= s.step; } }
        s.rot += (s.target - s.rot) * Math.min(1, dt * 0.004);
      }
      world.rotation.y = s.rot;
      const t = now / 1000;
      holders.forEach((o, i) => {
        // cada jockey se mece suavemente colgado de su pinza
        o.pivot.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.035;
        o.pivot.rotation.x = Math.sin(t * 0.8 + i * 2.3) * 0.025;
      });
      const f = ((Math.round(-s.rot / s.step) % n) + n) % n;
      if (f !== s.front) { s.front = f; onFront?.(items[f]); }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    const dom = renderer.domElement; dom.style.touchAction = 'pan-y'; dom.style.cursor = 'grab';
    const ray = new THREE.Raycaster(); const v2 = new THREE.Vector2();
    const down = (e) => { dom.setPointerCapture(e.pointerId); s.drag = true; s.x = e.clientX; s.base = s.rot; s.moved = 0; };
    const move = (e) => { if (!s.drag) return; const d = e.clientX - s.x; s.moved = Math.abs(d); s.rot = s.base + d * 0.006; };
    const up = (e) => {
      if (!s.drag) return; s.drag = false; s.idle = 0; s.target = Math.round(s.rot / s.step) * s.step;
      if (s.moved < 6) {
        const r = dom.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(v2, camera); const hit = ray.intersectObjects(caps, true)[0];
        if (hit) { let o = hit.object; while (o && !o.userData.slug) o = o.parent; const i = items.findIndex((p) => p.slug === o?.userData.slug);
          if (i >= 0) { if (i === s.front) onOpen?.(items[i]); else { const cur = Math.round(-s.target / s.step); let d = (((i - cur) % n) + n) % n; if (d > n / 2) d -= n; s.target -= d * s.step; } } }
      }
    };
    dom.addEventListener('pointerdown', down); dom.addEventListener('pointermove', move); dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', () => { s.drag = false; });
    dom.addEventListener('mouseenter', () => { s.hover = true; }); dom.addEventListener('mouseleave', () => { s.hover = false; });
    return () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      caps.forEach((c) => c.userData.dispose?.());
      owned.forEach((m) => m.dispose());
      rodGeo.dispose(); clipGeo.dispose(); capGeo.dispose(); envTex.dispose(); pm.dispose(); renderer.dispose(); dom.remove();
    };
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { const s = st.current; if (!s || !command) return; s.target -= command.dir * s.step; s.idle = 0; }, [command]);

  return (
    <div className="rack3d" ref={host}>
      {!ready && <div className="cap3d-loading">Armando el perchero…</div>}
    </div>
  );
}
