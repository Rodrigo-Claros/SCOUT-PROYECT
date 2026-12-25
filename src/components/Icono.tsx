// Íconos de trazo del sistema de diseño (cuadrícula de 24 px).
const TRAZOS = {
  cursos: "M2 8l10-5 10 5-10 5zM6 10v5c3 3 9 3 12 0v-5",
  calendario: "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4",
  noticias: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5",
  documento: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5",
  inscripcion: "M15 19a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M16 11h6",
  excursion: "M3 20l6-10 4 6 3-4 5 8zM15 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  servicio: "M12 21s-7-4.5-7-11a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 6.5-7 11-7 11z",
  familia: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M18 10a3 3 0 1 0 0-6M22 21a5 5 0 0 0-4-5",
  descargar: "M12 4v11M7 10l5 5 5-5M5 20h14",
  archivo: "M3 7h18v13H3zM3 7l2-3h14l2 3M10 12h4",
  buscar: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5",
  inicio: "M3 11l9-7 9 7v9H3zM9 20v-6h6v6",
  flecha: "M5 12h14M13 6l6 6-6 6",
  derecha: "M9 6l6 6-6 6",
  izquierda: "M15 6l-6 6 6 6",
  abajo: "M6 9l6 6 6-6",
  menu: "M4 7h16M4 12h16M4 17h16",
  cerrar: "M6 6l12 12M18 6L6 18",
  // Panel administrativo
  panel: "M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z",
  usuarios: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3",
  llave: "M14 10a5 5 0 1 0-4 4.9V17h2v2h2v2h4v-4l-4.1-4.1A5 5 0 0 0 14 10zM8 8h.01",
  salir: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  actividad: "M3 12h4l3-8 4 16 3-8h4",
  externo: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  mapa: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  foto: "M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  escudo: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export default function Icono({ nombre, className = "size-6", grosor = 1.8 }:
  { nombre: NombreIcono; className?: string; grosor?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round"
      className={`shrink-0 ${className}`} aria-hidden="true">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}

export function CirculoIcono({ nombre, className = "size-13" }: { nombre: NombreIcono; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full bg-lavanda text-scout ${className}`}>
      <Icono nombre={nombre} className="size-1/2" />
    </span>
  );
}
