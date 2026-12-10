import { useId } from 'react';
import { opt } from '../config/custom.js';

const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + amt * (amt > 0 ? 255 - v : v))));
  return `rgb(${c(n >> 16)}, ${c((n >> 8) & 255)}, ${c(n & 255)})`;
};

/** Conejo bordado (mirando a la izquierda) con su accesorio. Coordenadas locales ~0–110. */
function Rabbit({ motif, thread, uid }) {
  const t = thread.hex;
  const dark = shade(t, -0.45), light = shade(t, 0.35);
  const fill = `url(#st-${uid})`;
  const ln = { stroke: dark, strokeWidth: 1.6, strokeLinejoin: 'round' };
  return (
    <g>
      {/* orejas */}
      <path d="M50 44 C38 14 40 -14 49 -26 C58 -15 63 12 61 44 Z" fill={fill} {...ln} />
      <path d="M51 38 C44 16 45 -6 49 -16 C54 -6 57 16 57 38 Z" fill={motif === 'gorro' ? fill : '#d9a3ad'} opacity=".75" />
      <path d="M62 44 C66 10 78 -14 90 -20 C94 -5 84 22 71 47 Z" fill={fill} {...ln} />
      <path d="M66 40 C70 16 79 -2 86 -8 C87 4 80 22 70 41 Z" fill="#d9a3ad" opacity=".75" />
      {/* cabeza */}
      <path d="M30 70 C20 58 31 40 55 38 C81 36 94 53 91 73 C89 93 71 105 52 105 C41 105 34 99 28 93 C19 91 13 86 13 80 C13 73 22 71 30 70 Z" fill={fill} {...ln} />
      <path d="M40 92 C52 100 70 98 82 86" fill="none" stroke={light} strokeWidth="1.2" opacity=".6" />
      {/* ojo, nariz, bigotes */}
      <ellipse cx="44" cy="66" rx="5" ry="4.2" fill="#d99a2b" stroke="#2a1d10" strokeWidth="1" />
      <circle cx="43.4" cy="66" r="2" fill="#1a1208" />
      <path d="M38 61 C42 58 48 59 51 62" fill="none" stroke={dark} strokeWidth="1.6" />
      <ellipse cx="15.5" cy="78" rx="3.2" ry="2.4" fill="#e7a3b0" />
      <g stroke={light} strokeWidth=".9" opacity=".9">
        <path d="M20 82 L2 78" /><path d="M20 84 L1 86" /><path d="M21 86 L4 93" />
      </g>

      {motif === 'rosa' && (
        <g transform="translate(46 104)">
          <path d="M-6 4 C-18 10 -24 6 -26 0 C-18 -2 -10 0 -6 4 Z" fill="#2f7a3b" stroke="#1d4d25" strokeWidth=".8" />
          <path d="M14 6 C26 12 32 8 34 1 C25 -1 18 1 14 6 Z" fill="#2f7a3b" stroke="#1d4d25" strokeWidth=".8" />
          <circle r="13" fill="#c41d2a" stroke="#7a0e16" strokeWidth="1" />
          <path d="M0 -9 C7 -9 9 -2 6 3 C3 8 -5 7 -6 1 C-7 -4 -2 -6 1 -4 C4 -2 3 2 0 2" fill="none" stroke="#7a0e16" strokeWidth="1.4" />
        </g>
      )}
      {motif === 'bandana' && (
        <g>
          <path d="M12 77 C30 84 70 86 93 77 L89 96 C70 113 30 113 15 97 Z" fill="#2c3f8f" stroke="#18245a" strokeWidth="1.2" />
          <path d="M91 80 L108 74 L103 88 Z M91 84 L106 97 L94 99 Z" fill="#2c3f8f" stroke="#18245a" strokeWidth="1" />
          <g fill="none" stroke="#dfe6ff" strokeWidth="1">
            <path d="M28 92 c3 -4 7 -1 5 2 M45 98 c3 -4 7 -1 5 2 M62 96 c3 -4 7 -1 5 2 M78 89 c3 -4 7 -1 5 2 M36 103 c2 -3 5 -1 4 2 M56 106 c2 -3 5 -1 4 2" />
          </g>
        </g>
      )}
      {motif === 'corona' && (
        <g>
          <path d="M46 46 L50 24 L60 37 L68 18 L76 36 L86 22 L90 46 Z" fill="#d6a83a" stroke="#8a6714" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M46 46 L90 46 L89 52 L47 52 Z" fill="#c4962c" stroke="#8a6714" strokeWidth="1" />
          <circle cx="68" cy="48.5" r="2" fill="#c41d2a" /><circle cx="56" cy="48.5" r="1.6" fill="#2c3f8f" /><circle cx="80" cy="48.5" r="1.6" fill="#2c3f8f" />
        </g>
      )}
      {motif === 'lentes' && (
        <g stroke="#c99a3a" strokeWidth="2.2" fill="#141414">
          <rect x="30" y="59" width="22" height="14" rx="5" />
          <rect x="58" y="59" width="22" height="14" rx="5" />
          <path d="M52 64 L58 64" fill="none" />
          <path d="M80 63 L91 60" fill="none" />
        </g>
      )}
      {motif === 'lazo' && (
        <g transform="translate(64 44)">
          <path d="M0 0 C-14 -14 -24 -6 -22 4 C-20 12 -8 8 0 0 Z" fill="#d8202e" stroke="#7a0e16" strokeWidth="1.2" />
          <path d="M0 0 C14 -14 26 -6 24 4 C22 12 8 8 0 0 Z" fill="#d8202e" stroke="#7a0e16" strokeWidth="1.2" />
          <path d="M-2 2 L-10 18 L-4 16 L0 22 L4 4 Z" fill="#c41d2a" stroke="#7a0e16" strokeWidth="1" />
          <circle r="4.5" fill="#b0141f" stroke="#7a0e16" strokeWidth="1" />
        </g>
      )}
      {motif === 'gorro' && (
        <g>
          <path d="M27 60 C26 34 48 22 64 24 C82 26 95 38 93 60 C76 54 46 54 27 60 Z" fill="#1d1d1f" stroke="#000" strokeWidth="1.2" />
          <path d="M26 58 C46 51 76 51 94 58 L93 66 C76 59 46 59 27 66 Z" fill="#2a2a2d" stroke="#000" strokeWidth="1" />
          <g stroke="#3a3a3e" strokeWidth="1.2">{[34, 42, 50, 58, 66, 74, 82, 89].map((x) => <path key={x} d={`M${x} 57 L${x} 64`} />)}</g>
        </g>
      )}
      {motif === 'trebol' && (
        <g transform="translate(100 64)">
          <path d="M0 0 C-2 8 -1 16 4 22" fill="none" stroke="#5b7a2a" strokeWidth="2" />
          {[0, 120, 240].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M0 0 C-8 -4 -10 -12 -5 -15 C-1 -17 0 -13 0 -11 C0 -13 1 -17 5 -15 C10 -12 8 -4 0 0 Z" fill="#7ea33a" stroke="#4b6a1f" strokeWidth="1" />
          ))}
        </g>
      )}
    </g>
  );
}

/** Jockey dibujado en vista frontal, con forma, colores y bordado elegidos. */
export default function CapSVG({ design, className = '', title }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const base = opt.color(design).hex;
  const visor = design.visor === 'igual' ? base : opt.visor(design).hex;
  const thread = opt.thread(design);
  const flat = design.shape === 'plana';
  const trucker = design.shape === 'trucker';
  const seam = shade(base, -0.35);
  const vseam = shade(visor, base === '#ece6da' || visor === '#ece6da' ? -0.25 : 0.25);
  const crown = 'M56 262 C52 158 116 84 200 82 C284 84 348 158 344 262 C276 248 124 248 56 262 Z';
  const visorD = flat
    ? 'M22 262 C110 246 290 246 378 262 L384 292 C300 306 100 306 16 292 Z'
    : 'M50 260 C120 244 280 244 350 260 C366 288 350 318 312 332 C262 348 138 348 88 332 C50 318 34 288 50 260 Z';
  const under = flat
    ? 'M22 262 C110 246 290 246 378 262 L380 270 C300 258 100 258 20 270 Z'
    : 'M50 260 C120 244 280 244 350 260 C352 266 351 271 348 276 C280 262 120 262 52 276 C49 271 48 266 50 260 Z';

  return (
    <svg viewBox="0 0 400 380" className={className} role="img" aria-label={title || 'Vista previa de tu jockey'}>
      <defs>
        <filter id={`suede-${uid}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" result="g" />
          <feComponentTransfer in="g" result="g2"><feFuncA type="linear" slope=".18" /></feComponentTransfer>
          <feComposite in="g2" in2="SourceGraphic" operator="in" result="tex" />
          <feBlend in="SourceGraphic" in2="tex" mode="multiply" />
        </filter>
        <radialGradient id={`light-${uid}`} cx="38%" cy="28%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".38" />
        </radialGradient>
        <linearGradient id={`vis-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".4" />
          <stop offset=".22" stopColor="#fff" stopOpacity=".10" />
          <stop offset=".7" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
        <pattern id={`mesh-${uid}`} width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill={shade(base, 0.12)} />
          <circle cx="3.5" cy="3.5" r="1.7" fill={shade(base, -0.5)} />
        </pattern>
        <pattern id={`st-${uid}`} width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="3" height="3" fill={thread.hex} />
          <rect width="1.1" height="3" fill={shade(thread.hex, -0.22)} />
        </pattern>
        <clipPath id={`clip-${uid}`}><path d={crown} /></clipPath>
      </defs>

      <ellipse cx="200" cy="352" rx="160" ry="12" fill="#000" opacity=".16" />

      {/* copa */}
      <g filter={`url(#suede-${uid})`}>
        <path d={crown} fill={base} />
        {trucker && (
          <g clipPath={`url(#clip-${uid})`}>
            <path d="M40 270 L40 140 C80 110 104 140 112 270 Z" fill={`url(#mesh-${uid})`} />
            <path d="M360 270 L360 140 C320 110 296 140 288 270 Z" fill={`url(#mesh-${uid})`} />
          </g>
        )}
      </g>
      <g fill="none" stroke={seam} strokeWidth="1.6" clipPath={`url(#clip-${uid})`}>
        <path d="M200 86 C146 110 116 176 110 262" />
        <path d="M200 86 C254 110 284 176 290 262" />
        <path d="M200 86 C146 110 116 176 110 262" transform="translate(5 0)" strokeDasharray="3 3" opacity=".7" />
        <path d="M200 86 C254 110 284 176 290 262" transform="translate(-5 0)" strokeDasharray="3 3" opacity=".7" />
      </g>
      <circle cx="146" cy="132" r="3.2" fill={seam} /><circle cx="254" cy="132" r="3.2" fill={seam} />
      <ellipse cx="200" cy="84" rx="13" ry="6" fill={shade(base, -0.15)} stroke={seam} strokeWidth="1.2" />

      {/* bordado */}
      <g transform="translate(146 118) scale(1.04)" style={{ filter: 'drop-shadow(0 1.4px 0.8px rgba(0,0,0,.45))' }}>
        <Rabbit motif={design.motif} thread={thread} uid={uid} />
      </g>
      {design.initials && (
        <text x="300" y="226" transform="rotate(12 300 226)" textAnchor="middle" fontFamily="Georgia, serif" fontSize="17" fontWeight="700" letterSpacing="2"
          fill={thread.hex} stroke={shade(thread.hex, -0.45)} strokeWidth=".6">{design.initials}</text>
      )}
      <path d={crown} fill={`url(#light-${uid})`} />

      {/* visera */}
      <g filter={`url(#suede-${uid})`}><path d={visorD} fill={visor} /></g>
      <path d={visorD} fill={`url(#vis-${uid})`} />
      <path d={under} fill="#000" opacity=".35" />
      <g fill="none" stroke={vseam} strokeWidth="1.2" strokeDasharray="3 3" opacity=".75">
        {flat
          ? [0, 7, 14].map((o) => <path key={o} d={`M${34 + o} ${274 + o * 0.5} C120 ${262 + o} 280 ${262 + o} ${366 - o} ${274 + o * 0.5}`} />)
          : [0, 11, 22, 33].map((o) => <path key={o} d={`M${62 + o * 0.5} ${282 + o * 0.9} C130 ${270 + o * 1.15} 270 ${270 + o * 1.15} ${338 - o * 0.5} ${282 + o * 0.9}`} />)}
      </g>
      <path d={flat ? 'M40 262 C120 250 280 250 360 262' : 'M58 260 C124 248 276 248 342 260'} fill="none" stroke={shade(base, -0.4)} strokeWidth="2.4" />
    </svg>
  );
}
