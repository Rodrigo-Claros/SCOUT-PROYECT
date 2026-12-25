// Fechas y horas en El Salvador (America/El_Salvador: UTC−6 todo el año, sin horario de verano).
// Puro: se usa en el servidor, en los formularios y en las pruebas.

export const ZONA_SV = "America/El_Salvador";
const DESFASE_SV = "-06:00";

/** "2027-01-15T09:30" (hora local escrita en un formulario) → instante ISO con la zona de El Salvador. */
export function instanteDesdeLocalSV(local: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const fecha = new Date(`${local}:00${DESFASE_SV}`);
  return Number.isNaN(fecha.getTime()) ? null : fecha.toISOString();
}

function partesSV(iso: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_SV, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return p as Record<"year" | "month" | "day" | "hour" | "minute", string>;
}

/** Instante ISO → "2027-01-15T09:30" en hora de El Salvador (para un <input type="datetime-local">). */
export function localSVDesdeInstante(iso: string | null | undefined) {
  if (!iso) return "";
  const p = partesSV(iso);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Instante ISO → fecha "2027-01-15" en El Salvador. */
export function fechaSVDesdeInstante(iso: string) {
  const p = partesSV(iso);
  return `${p.year}-${p.month}-${p.day}`;
}

/** "2027-01" → mes anterior o siguiente ("2026-12", "2027-02"). */
export function moverMes(clave: string, salto: number) {
  const [a, m] = clave.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + salto, 1));
  return d.toISOString().slice(0, 7);
}

/** Días de la cuadrícula de un mes (semana de lunes a domingo); null = hueco. */
export function semanasDelMes(clave: string) {
  const [a, m] = clave.split("-").map(Number);
  const primero = new Date(Date.UTC(a, m - 1, 1));
  const hueco = (primero.getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(a, m, 0)).getUTCDate();
  const celdas: (string | null)[] = [
    ...Array<null>(hueco).fill(null),
    ...Array.from({ length: total }, (_, i) => `${clave}-${String(i + 1).padStart(2, "0")}`),
  ];
  while (celdas.length % 7) celdas.push(null);
  return Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
}
