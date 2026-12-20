// Utilidades puras (sin JSON). Se pueden usar en componentes de cliente
// sin cargar los datos completos en el navegador.
import type { DiaSemana, Evento, Rama } from "@/types";

export const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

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
