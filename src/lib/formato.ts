// Utilidades puras (sin JSON). Se pueden usar en componentes de cliente
// sin cargar los datos completos en el navegador.
import type { DiaSemana, Evento, Rama } from "@/types";

export const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

export const MESES_CORTOS = MESES.map((m) => m.slice(0, 3));

const DIAS: Record<DiaSemana, string> = {
  lunes: "Lunes", martes: "Martes", miercoles: "Miércoles", jueves: "Jueves",
  viernes: "Viernes", sabado: "Sábados", domingo: "Domingos",
};

/** "2025-03-14" → { anio: 2025, mes: 3, dia: 14 } (sin zonas horarias). */
function partes(iso: string) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return { anio, mes, dia };
}

/** "2025-03-14" → "14 de marzo de 2025" */
export function formatFecha(iso: string) {
  const { anio, mes, dia } = partes(iso);
  return `${dia} de ${MESES[mes - 1]} de ${anio}`;
}

/** Rango corto para eventos: "14 al 16 de marzo", "30 de mayo al 1 de junio". */
export function formatRango(inicio: string | null, fin: string | null, conAnio = false) {
  if (!inicio) return "Fechas por confirmar";
  const a = partes(inicio);
  const sufijo = conAnio ? ` de ${a.anio}` : "";
  if (!fin || fin === inicio) return `${a.dia} de ${MESES[a.mes - 1]}${sufijo}`;
  const b = partes(fin);
  if (a.mes === b.mes) return `${a.dia} al ${b.dia} de ${MESES[a.mes - 1]}${sufijo}`;
  return `${a.dia} de ${MESES[a.mes - 1]} al ${b.dia} de ${MESES[b.mes - 1]}${sufijo}`;
}

/** "14:00" → "2:00 p. m." (formato usado en El Salvador). */
export function formatHora(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  if (h === 12 && m === 0) return "12:00 m.";
  const sufijo = h < 12 ? "a. m." : "p. m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${sufijo}`;
}

export const nombreDia = (dia: DiaSemana) => DIAS[dia];

/** Clave y nombre de mes para agrupar eventos: "2025-03" → "Marzo 2025". */
export function nombreMes(clave: string) {
  const [anio, mes] = clave.split("-").map(Number);
  const m = MESES[mes - 1];
  return `${m[0].toUpperCase()}${m.slice(1)} ${anio}`;
}

export function agruparPorMes(eventos: Evento[]) {
  const grupos = new Map<string, Evento[]>();
  for (const e of eventos) {
    if (!e.fechaInicio) continue;
    const clave = e.fechaInicio.slice(0, 7);
    grupos.set(clave, [...(grupos.get(clave) ?? []), e]);
  }
  return [...grupos.entries()].sort(([a], [b]) => a.localeCompare(b));
}

/** Fecha de hoy en El Salvador (ISO), sin depender de la zona del servidor. */
export const hoyEnElSalvador = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/El_Salvador" }).format(new Date());

export type EstadoEvento = "proximo" | "en-curso" | "finalizado";
export function estadoEvento(e: Pick<Evento, "fechaInicio" | "fechaFin">, hoy: string): EstadoEvento {
  if (!e.fechaInicio || e.fechaInicio > hoy) return "proximo";
  return (e.fechaFin ?? e.fechaInicio) < hoy ? "finalizado" : "en-curso";
}

/** "11 a 15 años" o "7 a 11 años · por confirmar". */
export const edadesRama = (r: Pick<Rama, "edadMin" | "edadMax" | "edadConfirmada">) =>
  `${r.edadMin} a ${r.edadMax} años${r.edadConfirmada ? "" : " · por confirmar"}`;

/** Algunos resúmenes importados son solo nombres de archivo («Manual-de-…-2024 Descarga»). */
export const resumenLegible = (t: string | null) => (t && !/\S+-\S+-\S+-\S+/.test(t) ? t : null);

/** Rama que corresponde a una edad (mismo criterio que getRamaPorEdad). */
export const ramaParaEdad = (ramas: Rama[], edad: number) =>
  ramas.find((r) => edad >= r.edadMin && edad < r.edadMax) ??
  ramas.find((r) => edad === r.edadMax) ?? null;

/** Texto legible (contraste AA) sobre un color de fondo: casi negro o blanco. */
export function textoSobre(hex: string) {
  const lum = (c: string) => {
    const v = parseInt(c, 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const h = hex.replace("#", "");
  const L = 0.2126 * lum(h.slice(0, 2)) + 0.7152 * lum(h.slice(2, 4)) + 0.0722 * lum(h.slice(4, 6));
  const contrasteBlanco = 1.05 / (L + 0.05);
  const contrasteOscuro = (L + 0.05) / (0.0144 + 0.05); // #1a1a1a
  return contrasteBlanco >= contrasteOscuro ? "#ffffff" : "#1a1a1a";
}

/** Quita tildes y pasa a minúsculas, para buscadores. */
export const normalizar = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const NOMBRE_RED: Record<string, string> = {
  facebook: "Facebook", instagram: "Instagram", x: "X (Twitter)", tiktok: "TikTok", youtube: "YouTube",
};

/** Etiqueta de cada tipo de noticia (las del sitio anterior y las del panel). */
export const TIPO_NOTICIA = {
  noticia: "Noticia", documento: "Publicación", convocatoria: "Convocatoria", comunicado: "Comunicado", cronica: "Crónica",
} as const;
