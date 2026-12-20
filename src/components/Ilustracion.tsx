// Ilustración del encabezado de la portada (volcanes, carpa y fogata).
// Sustitúyela por una foto real del movimiento cuando la oficina la comparta.
export default function Ilustracion({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" className={className}
      role="img" aria-label="Ilustración: volcanes al atardecer con una carpa y una fogata de campamento">
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a0a63" />
          <stop offset="0.6" stopColor="#4b12a3" />
          <stop offset="1" stopColor="#7a3fd1" />
        </linearGradient>
      </defs>
      <rect width="800" height="400" fill="url(#cielo)" />
      <circle cx="640" cy="110" r="46" fill="#f2b705" opacity="0.9" />
      {[[90, 60], [200, 40], [330, 85], [470, 50], [560, 30], [730, 70], [260, 120]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill="#ffffff" opacity="0.7" />
      ))}
      <path d="M0 300 L170 150 L230 190 L330 110 L470 260 L560 200 L800 320 V400 H0Z" fill="#350c75" />
      <path d="M300 140 l30 -30 l30 30 l-12 -4 l-18 10 l-16 -8z" fill="#ffffff" opacity="0.85" />
      <path d="M0 340 Q200 280 400 330 T800 310 V400 H0Z" fill="#1fa64a" />
      <path d="M0 370 Q250 330 500 365 T800 350 V400 H0Z" fill="#168a3c" />
      <path d="M150 360 L210 270 L270 360Z" fill="#e0302b" />
      <path d="M210 270 L210 360" stroke="#7a1a17" strokeWidth="4" />
      <path d="M196 360 L210 318 L224 360Z" fill="#7a1a17" />
      <g transform="translate(360 352)">
        <path d="M-22 8 L22 -4 M-22 -4 L22 8" stroke="#6b3e1d" strokeWidth="6" strokeLinecap="round" />
        <path d="M0 -40 C14 -22 16 -10 0 0 C-16 -10 -14 -22 0 -40Z" fill="#f58220" />
        <path d="M0 -24 C7 -14 8 -8 0 -2 C-8 -8 -7 -14 0 -24Z" fill="#f2b705" />
      </g>
    </svg>
  );
}
