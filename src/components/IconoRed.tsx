// Íconos simples de redes sociales (trazos genéricos).
export default function IconoRed({ red, className = "h-5 w-5" }: { red: string; className?: string }) {
  const comun = { className, viewBox: "0 0 24 24", "aria-hidden": true as const };
  switch (red) {
    case "facebook":
      return (
        <svg {...comun} fill="currentColor">
          <path d="M14 8.5V6.8c0-.8.5-1 .9-1H17V2.2L14.1 2C11 2 10.3 4.3 10.3 5.8v2.7H8v3.7h2.3V22H14v-9.8h2.8l.4-3.7z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...comun} fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "x":
      return (
        <svg {...comun} fill="currentColor">
          <path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" />
        </svg>
      );
    default:
      return (
        <svg {...comun} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
        </svg>
      );
  }
}
