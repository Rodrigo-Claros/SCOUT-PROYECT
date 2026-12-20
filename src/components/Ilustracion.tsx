// Paisaje de campamento en tonos del morado institucional. Acompaña al
// marcador de la foto principal hasta que la oficina comparta una real.
export default function Ilustracion({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 480" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <rect width="800" height="480" fill="#cfc5de" />
      <circle cx="610" cy="150" r="54" fill="#f5f3f8" />
      <path d="M0 360 L190 180 L262 236 L372 142 L520 300 L612 236 L800 350 V480 H0Z" fill="#b9accf" />
      <path d="M372 142 l-36 31 l20 -2 l14 12 l16 -14 l20 6z" fill="#f5f3f8" />
      <path d="M0 400 Q200 330 420 386 T800 368 V480 H0Z" fill="#9a84bd" />
      <path d="M0 440 Q260 392 520 432 T800 420 V480 H0Z" fill="#7652a8" />
      <path d="M470 428 L548 306 L626 428Z" fill="#4c13a1" />
      <path d="M526 428 L548 362 L570 428Z" fill="#2e0b63" />
      <path d="M548 306 V290 l20 7 l-20 7" fill="#f5f3f8" stroke="#2e0b63" strokeWidth="2" />
      <g fill="#4c13a1">
        <path d="M116 424 l26 -78 l26 78z" />
        <path d="M122 384 l20 -62 l20 62z" />
        <path d="M184 430 l20 -60 l20 60z" />
      </g>
    </svg>
  );
}
