import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { loadImage } from './photoSpin.js';
import { buildCap } from './capModel.js';
import { productDesign } from './designs.js';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Perchero 3D: aro dorado que gira; cada jockey es su foto real (The Outlaw gira con sus 4 fotos). */
export default function Rack3D({ products, onFront, onOpen, command }) {
  const host = useRef(null);
  const st = useRef(null);
  const [ready, setReady] = useState(false);
  const items = products.filter((p) => p.cutout || productDesign(p));
  const n = items.length;

  useEffect(() => {
    const el = host.current; if (!el || !n) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
    const key = new THREE.DirectionalLight('#fff', 2.2); key.position.set(3, 5, 6); scene.add(key);
    const warm = new THREE.DirectionalLight('#e9cf96', 1.2); warm.position.set(-4, 3, -4); scene.add(warm);
    scene.add(new THREE.HemisphereLight('#fff', '#222', 0.35));
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const R = 3.5;
    const world = new THREE.Group(); scene.add(world);
    const gold = new THREE.MeshStandardMaterial({ color: '#c8a865', metalness: 1, roughness: 0.28 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.035, 16, 200), gold); ring.rotation.x = Math.PI / 2; ring.position.y = 1.55; world.add(ring);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.35, 24), gold); pole.position.y = -0.625; scene.add(pole);
    for (let k = 0; k < 2; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, R, 12), gold); sp.rotation.z = Math.PI / 2; sp.rotation.y = (k * Math.PI) / 2; sp.position.y = 1.55; world.add(sp); }
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.08, 64), new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.6, metalness: 0.3 })); base.position.y = -2.8; scene.add(base);

    const holders = []; const caps = []; const qTmp = new THREE.Quaternion();
    items.forEach((p, i) => {
      const h = new THREE.Group(); const a = (i / n) * Math.PI * 2;
      h.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); world.add(h);
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.60, 8), gold); hook.position.set(0, 1.215, 0); h.add(hook);
      const hk = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.020, 8, 24), gold); hk.position.set(0, 0.90, 0); h.add(hk);
      const spin = new THREE.Group(); spin.position.y = 0.26; h.add(spin);
      holders.push({ h, spin, a, p });
      const mk = (img, h) => {
        const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
        const m = new THREE.Mesh(new THREE.PlaneGeometry(h * img.width / img.height, h), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.08, toneMapped: false }));
        m.renderOrder = 1; m.userData.slug = p.slug; return m;
      };
      const d = productDesign(p);
      if (d) buildCap(d, { size: 1536, dark: true }).then((cap) => {
        // The Outlaw: jockey 3D real que gira sobre su gancho
        cap.scale.setScalar(0.62); cap.position.set(0, 0, 0); cap.traverse((o) => { o.userData.slug = p.slug; }); spin.add(cap);
        holders[i].cap3d = cap; caps.push(cap); holders[i].ok = true; if (holders.filter((o) => o.ok).length === n) setReady(true);
      });
      else loadImage(p.cutout).then((img) => {
        if (img) { const m = mk(img, 1.25); spin.add(m); holders[i].plane = m; caps.push(m); }
        holders[i].ok = true; if (holders.filter((o) => o.ok).length === n) setReady(true);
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
        // cada jockey gira 360Â° lentamente sobre su gancho y se mece un poco
        o.h.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.03;
        if (o.cap3d) { o.spin.rotation.set(0, reduced() ? Math.PI : t * 0.45 + i + Math.PI, 0); return; }
        // las fotos de los demÃ¡s modelos siempre miran a la cÃ¡mara
        world.updateMatrixWorld(); o.h.getWorldQuaternion(qTmp); o.spin.quaternion.copy(qTmp).invert().multiply(camera.quaternion);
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
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); caps.forEach((c) => { if (c.userData.dispose) c.userData.dispose(); else { c.geometry.dispose(); c.material.map?.dispose(); c.material.dispose(); } }); pm.dispose(); renderer.dispose(); dom.remove(); };
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { const s = st.current; if (!s || !command) return; s.target -= command.dir * s.step; s.idle = 0; }, [command]);

  return (
    <div className="rack3d" ref={host}>
      {!ready && <div className="cap3d-loading">Armando el perchero…</div>}
    </div>
  );
}
