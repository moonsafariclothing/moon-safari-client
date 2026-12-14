import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(0.55, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}

const Cap3D = forwardRef(function Cap3D({ autoRotate = true, dark = false, controls = true, className = '', label = 'Jockey 3D' }, ref) {
  const host = useRef(null);
  const st = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const el = host.current; if (!el) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Tono fílmico: el negro de la gamuza conserva matices en vez de verse gris plano
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = dark ? 1.15 : 1.0;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);

    // Iluminación de estudio: un entorno (reflejos suaves, sheen de la gamuza) + luz principal y de relleno
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = dark ? 0.75 : 0.55;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1a, 0.2));
    const sun = new THREE.DirectionalLight(0xffffff, dark ? 1.3 : 1.1);
    sun.position.set(2.5, 4, 4); scene.add(sun);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(-3, 1, -3); scene.add(fill);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: dark ? 0.9 : 0.6 }),
    );
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.02; scene.add(shadow);

    const pivot = new THREE.Group(); scene.add(pivot);

    const s = st.current = {
      pivot, model: null, yaw: 0, pitch: 0.12, tYaw: 0, tPitch: 0.12, vYaw: 0, vPitch: 0,
      dist: 5.3, tDist: 5.3, base: 5.3,
      drag: false, last: null, pts: new Map(), pinch: 0, d0: 6, idle: 0,
      hover: false, hYaw: null, visible: true, auto: autoRotate, zoomed: false,
    };

    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight || w;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      s.base = w / h < 0.9 ? 6.4 : 5.3; if (!s.zoomed) s.tDist = s.base;
    };
    const ro = new ResizeObserver(fit); ro.observe(el); fit();
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; }, { threshold: 0.01 }); io.observe(el);

    // Cargar GLB
    new GLTFLoader().load('/models/Gorra_Conejo.glb', (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const sc = 1.8 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(sc);
      // Centrar en el origen (el pivote gira en torno al centro del jockey) y sombra bajo la base
      model.position.set(-center.x * sc, -center.y * sc, -center.z * sc);
      shadow.position.y = -(size.y * sc) / 2 - 0.02;
      const aniso = renderer.capabilities.getMaxAnisotropy();
      model.traverse((o) => {
        if (!o.isMesh) return;
        for (const m of [].concat(o.material)) {
          for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) if (m[k]) m[k].anisotropy = aniso;
        }
      });
      s.model = model;
      pivot.add(model);
      setReady(true);
    }, undefined, () => setFailed(true));

    let raf, prev = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - prev); prev = now;
      if (!s.visible) return;
      if (s.drag) { /* drag fija yaw/pitch directamente */ }
      else if (s.hover) {
        s.yaw += (s.tYaw - s.yaw) * Math.min(1, dt * 0.008);
        s.pitch += (s.tPitch - s.pitch) * Math.min(1, dt * 0.008);
      } else {
        s.idle += dt;
        s.yaw += s.vYaw; s.pitch += s.vPitch; s.vYaw *= 0.95; s.vPitch *= 0.9;
        if (s.goto) {
          s.yaw += (s.tYaw - s.yaw) * Math.min(1, dt * 0.006);
          s.pitch += (s.tPitch - s.pitch) * Math.min(1, dt * 0.006);
          if (Math.abs(s.tYaw - s.yaw) + Math.abs(s.tPitch - s.pitch) < 0.002) s.goto = false;
        } else if (s.auto && !reduced() && s.idle > 1600 && !s.zoomed) {
          s.yaw += dt * 0.0005;
          s.pitch += (0.12 - s.pitch) * Math.min(1, dt * 0.002);
        }
      }
      s.pitch = Math.max(-0.75, Math.min(1.5, s.pitch));
      s.dist += (s.tDist - s.dist) * Math.min(1, dt * 0.01);
      pivot.rotation.set(0, 0, 0); pivot.rotateY(s.yaw); pivot.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), s.pitch);
      const fy = s.zoomed ? 0.2 : 0;
      camera.position.set(0, fy, s.dist); camera.lookAt(0, fy, 0);
      shadow.material.opacity = (dark ? 0.9 : 0.6) * Math.max(0, 1 - Math.abs(s.pitch) * 0.7);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    const dom = renderer.domElement;
    const P = (e) => ({ x: e.clientX, y: e.clientY });
    const hover = (e) => {
      const r = dom.getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      if (fx < 0 || fx > 1 || fy < 0 || fy > 1 || s.zoomed) return;
      if (s.hYaw == null) s.hYaw = Math.round(s.yaw / TAU) * TAU;
      s.hover = true; s.goto = false; s.idle = 0;
      s.tYaw = s.hYaw + (fx - 0.5) * TAU;
      s.tPitch = (0.58 - fy) * 3.0;
    };
    const down = (e) => {
      dom.setPointerCapture(e.pointerId); s.pts.set(e.pointerId, P(e));
      s.drag = true; s.last = P(e); s.goto = false; s.idle = 0; s.vYaw = s.vPitch = 0;
      if (s.pts.size === 2) { const [a, b] = [...s.pts.values()]; s.pinch = Math.hypot(a.x - b.x, a.y - b.y); s.d0 = s.tDist; }
    };
    const move = (e) => {
      if (e.pointerType === 'mouse' && !s.pts.has(e.pointerId)) return hover(e);
      if (!s.pts.has(e.pointerId)) return; s.pts.set(e.pointerId, P(e));
      if (s.pts.size === 2) {
        const [a, b] = [...s.pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (s.pinch) { s.tDist = Math.max(2.2, Math.min(10, s.d0 * (s.pinch / d))); s.zoomed = s.tDist < s.base - 0.5; }
        return;
      }
      const p = P(e), dx = p.x - s.last.x, dy = p.y - s.last.y; s.last = p;
      s.vYaw = dx * 0.009; s.vPitch = dy * 0.007;
      s.yaw += s.vYaw; s.pitch = Math.max(-0.75, Math.min(1.5, s.pitch + s.vPitch));
      if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx) * 1.5 && Math.abs(s.pitch) >= 1.5) window.scrollBy(0, -dy);
    };
    const up = (e) => { s.pts.delete(e.pointerId); if (!s.pts.size) { s.drag = false; s.idle = 0; s.hYaw = null; s.hover = false; } };
    const wheel = (e) => { if (!s.wheelOk) return; e.preventDefault(); s.tDist = Math.max(2.2, Math.min(10, s.tDist * (e.deltaY > 0 ? 1.1 : 0.9))); s.zoomed = s.tDist < s.base - 0.5; };
    dom.addEventListener('pointerdown', down); dom.addEventListener('pointermove', move);
    dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up);
    dom.addEventListener('wheel', wheel, { passive: false });
    dom.addEventListener('mouseenter', () => { s.wheelOk = true; });
    dom.addEventListener('mouseleave', () => { s.wheelOk = false; s.hover = false; s.hYaw = null; s.idle = 0; });
    dom.style.touchAction = 'none'; dom.style.cursor = 'grab';

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      s.model?.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      envTex.dispose(); pmrem.dispose(); renderer.dispose(); dom.remove();
    };
  }, [dark]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (st.current) st.current.auto = autoRotate; }, [autoRotate]);

  const goto = (yawOff, pitch, dist) => {
    const s = st.current; if (!s) return;
    const front = Math.round(s.yaw / TAU) * TAU;
    s.tYaw = front + yawOff; s.tPitch = pitch; s.goto = true; s.hover = false; s.vYaw = s.vPitch = 0; s.idle = -5000;
    s.tDist = dist ?? s.base; s.zoomed = s.tDist < s.base - 0.5;
  };
  const api = {
    detail() { goto(0, 0.05, 3.2); },
    back()   { goto(Math.PI, 0.12); },
    top()    { goto(0, 1.45); },
    under()  { goto(0, -0.75); },
    reset()  { goto(0, 0.12); const s = st.current; if (s) s.idle = 0; },
    zoom(f)  { const s = st.current; if (!s) return; s.tDist = Math.max(2.2, Math.min(10, s.tDist * f)); s.zoomed = s.tDist < s.base - 0.5; s.idle = -5000; },
  };
  useImperativeHandle(ref, () => api);

  if (failed) return null;
  return (
    <div className={`cap3d ${dark ? 'dark' : ''} ${className}`} role="img" aria-label={`${label}. ${t('cap3d.ariaHint')}`}
      style={dark ? { background: 'radial-gradient(closest-side, rgba(255,255,255,.2), rgba(255,255,255,.06) 55%, transparent)' } : undefined}>
      <div className="cap3d-canvas" ref={host} />
      {!ready && <div className="cap3d-loading">{t('cap3d.loading')}</div>}
      {controls && (
        <div className="cap3d-ctrl">
          <button onClick={api.detail}>{t('cap3d.detail')}</button>
          <button onClick={api.back}>{t('cap3d.back')}</button>
          <button onClick={api.top}>{t('cap3d.top')}</button>
          <button onClick={api.under}>{t('cap3d.under')}</button>
          <button onClick={() => api.zoom(0.85)} aria-label={t('cap3d.zoomIn')}>+</button>
          <button onClick={() => api.zoom(1.18)} aria-label={t('cap3d.zoomOut')}>−</button>
          <button onClick={api.reset}>360°</button>
        </div>
      )}
      <span className="cap3d-hint">{t('cap3d.hint')}</span>
    </div>
  );
});

export default Cap3D;
