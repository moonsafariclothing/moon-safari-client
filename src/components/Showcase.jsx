import { useEffect, useRef, useState } from 'react';

const reduce = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Jockey que gira en 3D.
 * - Con `frames` (fotos de un giro de 360° real) muestra el giro completo y se puede arrastrar.
 * - Sin frames usa el recorte real del producto: oscila en 3D con luz y sombra, y se arrastra.
 */
export function Spin({ cutout, frames = [], alt, size = 520 }) {
  const stage = useRef(null);
  const [angle, setAngle] = useState(0);
  const full = frames.length >= 8;
  const st = useRef({ drag: false, x: 0, base: 0, from: 0, releasedAt: -1e9, spin: 0, vel: 0, last: 0, cur: 0, t0: 0 });

  useEffect(() => {
    let raf;
    const s = st.current;
    s.t0 = s.last = performance.now();
    const loop = (now) => {
      const dt = Math.min(64, now - s.last); s.last = now;
      if (!s.drag) {
        if (full) {
          s.spin += (reduce() ? 0 : dt * 0.03) + s.vel; s.vel *= 0.93;
          s.cur = s.spin;
        } else {
          const auto = reduce() ? 0 : Math.sin((now - s.t0) / 1700) * 30;
          const k = Math.min(1, (now - s.releasedAt) / 1500);
          const e = k * k * (3 - 2 * k);
          s.cur = s.from + (auto - s.from) * e;
        }
        setAngle(s.cur);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [full]);

  const down = (e) => { const s = st.current; s.drag = true; s.x = e.clientX; s.base = s.cur; s.vel = 0; stage.current?.setPointerCapture?.(e.pointerId); };
  const move = (e) => {
    const s = st.current; if (!s.drag) return;
    const d = (e.clientX - s.x) * (full ? 0.6 : 0.35);
    const a = full ? s.base + d : Math.max(-42, Math.min(42, s.base + d));
    s.vel = (a - s.cur) * 0.5; s.cur = a; s.spin = a; s.from = a; setAngle(a);
  };
  const up = () => { const s = st.current; if (!s.drag) return; s.drag = false; s.releasedAt = performance.now(); };

  const a = full ? ((angle % 360) + 360) % 360 : angle;
  const frame = full ? frames[Math.round((a / 360) * frames.length) % frames.length] : null;
  const light = full ? 50 : 50 - angle * 1.6;

  return (
    <div className="spin" ref={stage} style={{ '--size': `${size}px` }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      role="img" aria-label={`${alt}. Arrastra para girar.`}>
      <div className="spin-shadow" style={{ transform: `translateX(-50%) scaleX(${full ? 1 : 1 - Math.abs(angle) / 160})` }} />
      {full ? (
        <img className="spin-img" src={frame} alt="" draggable="false" />
      ) : (
        <div className="spin-obj" style={{ transform: `rotateY(${angle}deg) rotateX(${4 + Math.cos(angle / 20) * 2}deg)` }}>
          <img className="spin-img" src={cutout} alt="" draggable="false" />
          <div className="spin-sheen" style={{ WebkitMaskImage: `url(${cutout})`, maskImage: `url(${cutout})`, background: `linear-gradient(105deg, transparent ${light - 18}%, rgba(255,255,255,.28) ${light}%, transparent ${light + 18}%)` }} />
        </div>
      )}
      <span className="spin-hint">⟷ Arrastra para girar</span>
    </div>
  );
}

/** Lupa: muestra el detalle real ampliado donde pasa el cursor o el dedo. */
export function Loupe({ src, hi, alt, zoom = 2.6, className = '', ratio = '3 / 2', lens = 210, onOpen }) {
  const ref = useRef(null);
  const touch = typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches;
  const nat = useRef({ w: 0, h: 0 });
  const [p, setP] = useState(null);
  const at = (e) => {
    const r = ref.current.getBoundingClientRect();
    const { w: iw, h: ih } = nat.current;
    if (!iw) return;
    // tamaño con que se dibuja la foto (object-fit: cover)
    const sc = Math.max(r.width / iw, r.height / ih);
    const rw = iw * sc, rh = ih * sc, ox = (r.width - rw) / 2, oy = (r.height - rh) / 2;
    const px = Math.min(r.width, Math.max(0, e.clientX - r.left));
    const py = Math.min(r.height, Math.max(0, e.clientY - r.top));
    const L = window.innerWidth < 900 ? Math.round(lens * 0.72) : lens;
    setP({ px, py, L, bw: rw * zoom, bh: rh * zoom, bx: -((px - ox) * zoom - L / 2), by: -((py - oy) * zoom - L / 2) });
  };
  return (
    <div ref={ref} className={`loupe ${className} ${touch ? 'touch' : ''}`} style={{ aspectRatio: ratio }}
      onPointerMove={touch ? undefined : at} onPointerLeave={() => setP(null)} onClick={onOpen}>
      <img src={src} alt={alt} draggable="false" onLoad={(e) => { nat.current = { w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight }; }} />
      {p && (
        <div className="loupe-lens" style={{
          left: p.px, top: p.py, width: p.L, height: p.L,
          backgroundImage: `url(${hi || src})`,
          backgroundSize: `${p.bw}px ${p.bh}px`,
          backgroundPosition: `${p.bx}px ${p.by}px`,
        }} />
      )}
      {!p && <span className="loupe-hint">{touch ? 'Toca para hacer zoom' : 'Pasa el cursor · clic para zoom completo'}</span>}
      {onOpen && <button type="button" className="loupe-btn" aria-label="Abrir zoom" onClick={(e) => { e.stopPropagation(); onOpen(); }}>⤢</button>}
    </div>
  );
}

/**
 * Visor a pantalla completa con zoom real: rueda del mouse, pellizco, doble toque,
 * botones + / −, arrastrar para moverse y botón para ir directo al bordado.
 */
export function Zoomer({ images, start = 0, focus, focusIndex, initialZoom = 1, onClose, title }) {
  const fi = focusIndex ?? start;
  const [i, setI] = useState(start);
  const [z, setZ] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const box = useRef(null);
  const img = useRef(null);
  const g = useRef({ pts: new Map(), last: null, dist: 0, z0: 1 });
  const MAX = 6;

  const clampPos = (p, zz) => {
    const el = img.current, b = box.current; if (!el || !b) return p;
    const mx = Math.max(0, (el.offsetWidth * zz - b.clientWidth) / 2);
    const my = Math.max(0, (el.offsetHeight * zz - b.clientHeight) / 2);
    return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) };
  };
  // Zoom hacia un punto de la pantalla (cx, cy relativos al centro del visor)
  const zoomAt = (nz, cx = 0, cy = 0) => {
    nz = Math.max(1, Math.min(MAX, nz));
    setPos((p) => clampPos({ x: cx - ((cx - p.x) * nz) / z, y: cy - ((cy - p.y) * nz) / z }, nz));
    setZ(nz);
  };
  // Ir a un punto de la foto (fx, fy entre 0 y 1) con un zoom dado
  const goTo = (fx, fy, nz) => {
    const el = img.current, b = box.current; if (!el || !b) return;
    if (focus?.w && nz === 'fit') nz = Math.max(1.6, Math.min(5, 0.88 * Math.min(b.clientWidth / (focus.w * el.offsetWidth), b.clientHeight / (focus.h * el.offsetHeight))));
    else if (nz === 'fit') nz = 3;
    const p = { x: -(fx - 0.5) * el.offsetWidth * nz, y: -(fy - 0.5) * el.offsetHeight * nz };
    setZ(nz); setPos(clampPos(p, nz));
  };
  const reset = () => { setZ(1); setPos({ x: 0, y: 0 }); };

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') { setI((x) => (x + 1) % images.length); reset(); }
      if (e.key === 'ArrowLeft') { setI((x) => (x - 1 + images.length) % images.length); reset(); }
      if (e.key === '+' || e.key === '=') zoomAt(z * 1.5);
      if (e.key === '-') zoomAt(z / 1.5);
    };
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  });

  const onLoad = () => { if (i === fi && i === start && focus && initialZoom > 1) goTo(focus.x, focus.y, 'fit'); };
  const rel = (e) => { const r = box.current.getBoundingClientRect(); return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }; };

  const wheel = (e) => { e.preventDefault(); const c = rel(e); zoomAt(z * (e.deltaY < 0 ? 1.18 : 1 / 1.18), c.x, c.y); };
  useEffect(() => {
    const el = box.current; if (!el) return;
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });

  const down = (e) => { box.current.setPointerCapture(e.pointerId); g.current.pts.set(e.pointerId, rel(e)); g.current.last = rel(e); if (g.current.pts.size === 2) { const [a, b] = [...g.current.pts.values()]; g.current.dist = Math.hypot(a.x - b.x, a.y - b.y); g.current.z0 = z; } };
  const move = (e) => {
    const s = g.current; if (!s.pts.has(e.pointerId)) return;
    const c = rel(e); s.pts.set(e.pointerId, c);
    if (s.pts.size === 2) {
      const [a, b] = [...s.pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (s.dist) zoomAt(s.z0 * (d / s.dist), (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (z > 1 && s.last) {
      setPos((p) => clampPos({ x: p.x + c.x - s.last.x, y: p.y + c.y - s.last.y }, z));
      s.last = c;
    }
  };
  const up = (e) => { g.current.pts.delete(e.pointerId); g.current.last = g.current.pts.size ? [...g.current.pts.values()][0] : null; if (g.current.pts.size < 2) g.current.dist = 0; };
  const dbl = (e) => { const c = rel(e); if (z > 1.2) reset(); else zoomAt(3, c.x, c.y); };

  return (
    <div className="zoomer" role="dialog" aria-modal="true" aria-label={`Zoom: ${title}`}>
      <div className="zoomer-top">
        <span>{title} · {i + 1}/{images.length}</span>
        <button className="zoomer-x" onClick={onClose} aria-label="Cerrar">✕</button>
      </div>
      <div className="zoomer-stage" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={dbl} style={{ cursor: z > 1 ? 'grab' : 'zoom-in' }}>
        <img ref={img} key={images[i]} src={images[i]} alt="" draggable="false" onLoad={onLoad}
          style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${z})` }} />
      </div>
      <div className="zoomer-bar">
        {images.length > 1 && <button onClick={() => { setI((i - 1 + images.length) % images.length); reset(); }} aria-label="Anterior">‹</button>}
        <button onClick={() => zoomAt(z / 1.5)} aria-label="Alejar">−</button>
        <span className="zoomer-z">{Math.round(z * 100)}%</span>
        <button onClick={() => zoomAt(z * 1.5)} aria-label="Acercar">+</button>
        {focus && <button className="zoomer-focus" onClick={() => { if (i !== fi) { setI(fi); setTimeout(() => goTo(focus.x, focus.y, 'fit'), 120); } else goTo(focus.x, focus.y, 'fit'); }}>Ver bordado</button>}
        <button onClick={reset} aria-label="Ajustar">Ajustar</button>
        {images.length > 1 && <button onClick={() => { setI((i + 1) % images.length); reset(); }} aria-label="Siguiente">›</button>}
      </div>
      <p className="zoomer-help">Rueda o pellizca para acercar · arrastra para moverte · doble toque para ampliar</p>
    </div>
  );
}
