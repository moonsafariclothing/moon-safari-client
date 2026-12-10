/** Luna: conejita asesora de Moon Safari con su jockey negro y la luna bordada. Personaje original. */
export default function Mascot({ size = 64, mood = 'happy', className = '' }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={`mascot ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id="lu-fur" cx="42%" cy="34%" r="72%"><stop offset="0" stopColor="#ffffff" /><stop offset=".6" stopColor="#f1f0f3" /><stop offset="1" stopColor="#cfcdd6" /></radialGradient>
        <radialGradient id="lu-ear" cx="50%" cy="40%" r="70%"><stop offset="0" stopColor="#ffd1da" /><stop offset="1" stopColor="#f09aab" /></radialGradient>
        <linearGradient id="lu-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#36363a" /><stop offset="1" stopColor="#0b0b0c" /></linearGradient>
        <radialGradient id="lu-eye" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#4a3a2a" /><stop offset=".55" stopColor="#1b130c" /><stop offset="1" stopColor="#000" /></radialGradient>
        <filter id="lu-soft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodOpacity=".18" /></filter>
      </defs>
      <g filter="url(#lu-soft)">
        {/* orejas: una erguida y otra doblada */}
        <g className="mascot-ears">
          <path d="M37 52 C25 26 26 6 36 2 C47 -1 52 20 51 48 Z" fill="url(#lu-fur)" stroke="#bdbbc5" strokeWidth="1" />
          <path d="M39 47 C32 28 33 12 37.5 8 C43 8 46 26 46 45 Z" fill="url(#lu-ear)" />
          <path d="M70 47 C72 26 83 9 99 13 C106 15 99 26 88 32 C81 36 77 43 77 51 Z" fill="url(#lu-fur)" stroke="#bdbbc5" strokeWidth="1" />
          <path d="M73 45 C76 30 85 19 95 17 C95 22 87 28 81 33 C77 36 75 41 75 46 Z" fill="url(#lu-ear)" />
        </g>
        {/* cabeza con mejillas abultadas */}
        <path d="M26 78 C24 56 40 44 60 44 C80 44 96 56 94 78 C93 96 79 106 60 106 C41 106 27 96 26 78 Z" fill="url(#lu-fur)" stroke="#bdbbc5" strokeWidth="1" />
        <path d="M34 92 C40 101 50 105 60 105 C70 105 80 101 86 92" fill="none" stroke="#e2e0e8" strokeWidth="3" opacity=".6" />
        {/* mechón */}
        <path d="M52 47 C55 41 60 40 62 46 C64 41 69 42 68 48" fill="url(#lu-fur)" stroke="#bdbbc5" strokeWidth=".8" />
      </g>
      {/* jockey negro con luna dorada */}
      <path d="M27 60 C27 37 43 28 60 28 C78 28 93 38 93 58 C77 53 43 53 27 60 Z" fill="url(#lu-cap)" />
      <path d="M60 28 L60 54" stroke="#000" strokeWidth=".8" opacity=".5" />
      <path d="M87 55 C98 55 112 58 115 65 C106 68 95 64 84 61 Z" fill="#121214" />
      <path d="M86 57 C96 57 107 60 111 64" fill="none" stroke="#3a3a3e" strokeWidth=".8" strokeDasharray="2 1.5" />
      <ellipse cx="60" cy="29" rx="3.5" ry="1.8" fill="#2a2a2e" />
      <circle cx="47" cy="44" r="5.2" fill="#d9bc7d" />
      <circle cx="49.3" cy="42.6" r="4.6" fill="#1d1d20" />
      <circle cx="64" cy="41" r=".9" fill="#d9bc7d" /><circle cx="70" cy="45" r=".7" fill="#d9bc7d" />
      {/* ojos grandes con brillo y parpadeo */}
      <g className="mascot-eyes">
        {mood === 'wink'
          ? <path d="M41 77 Q46 73 51 77" fill="none" stroke="#1d1d1f" strokeWidth="2.4" strokeLinecap="round" />
          : <g className="mascot-eye"><ellipse cx="46" cy="76" rx="5.4" ry="6.4" fill="url(#lu-eye)" /><circle cx="47.8" cy="73.4" r="1.9" fill="#fff" /><circle cx="44.3" cy="78.6" r=".9" fill="#fff" opacity=".8" /></g>}
        <g className="mascot-eye"><ellipse cx="74" cy="76" rx="5.4" ry="6.4" fill="url(#lu-eye)" /><circle cx="75.8" cy="73.4" r="1.9" fill="#fff" /><circle cx="72.3" cy="78.6" r=".9" fill="#fff" opacity=".8" /></g>
      </g>
      <path d="M39 68 Q45 65 51 67" fill="none" stroke="#a6a3ad" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M69 67 Q75 65 81 68" fill="none" stroke="#a6a3ad" strokeWidth="1.2" strokeLinecap="round" />
      <ellipse cx="37" cy="88" rx="6" ry="3.4" fill="#f7b2c0" opacity=".55" />
      <ellipse cx="83" cy="88" rx="6" ry="3.4" fill="#f7b2c0" opacity=".55" />
      <path d="M56.5 84 Q60 82.5 63.5 84 L60 88 Z" fill="#ec8fa1" />
      <path d="M60 88 C60 92 55.5 94 52.5 91 M60 88 C60 92 64.5 94 67.5 91" fill="none" stroke="#6e6e73" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="58" y="91.5" width="4" height="3.4" rx=".8" fill="#fff" stroke="#c9c7cf" strokeWidth=".5" />
      <g stroke="#b5b3bd" strokeWidth=".8" strokeLinecap="round"><path d="M46 87 L30 85" /><path d="M46 89.5 L31 92.5" /><path d="M74 87 L90 85" /><path d="M74 89.5 L89 92.5" /></g>
    </svg>
  );
}
