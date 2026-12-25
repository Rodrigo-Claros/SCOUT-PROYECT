import Link from "next/link";
import { semanasDelMes } from "@/lib/fecha-sv";
import { nombreMes } from "@/lib/formato";

// Vista mensual del calendario (lunes a domingo). Sin estado ni datos del servidor:
// la usan el calendario público (componente de cliente) y el del panel (servidor).

export interface EventoCuadricula {
  id: string; titulo: string; inicio: string; fin: string; color: string; cancelado?: boolean; detalle?: string; href?: string;
}

const DIAS = [["Lun", "Lunes"], ["Mar", "Martes"], ["Mié", "Miércoles"], ["Jue", "Jueves"], ["Vie", "Viernes"], ["Sáb", "Sábado"], ["Dom", "Domingo"]];

export default function CuadriculaMes({ clave, eventos, hoy, navegacion }:
  { clave: string; eventos: EventoCuadricula[]; hoy: string; navegacion?: React.ReactNode }) {
  const semanas = semanasDelMes(clave);
  const delDia = (iso: string) => eventos.filter((e) => e.inicio <= iso && e.fin >= iso);
  const delMes = eventos.filter((e) => e.inicio <= `${clave}-31` && e.fin >= `${clave}-01`);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="titulo-bloque text-2xl" aria-live="polite">{nombreMes(clave)}</h2>
        {navegacion}
      </div>
      {/* Pantallas medianas y grandes: cuadrícula */}
      <table className="hidden w-full table-fixed border-collapse md:table">
        <caption className="sr-only">Eventos de {nombreMes(clave)}</caption>
        <thead>
          <tr>{DIAS.map(([c, l]) => <th key={l} scope="col" abbr={l} className="pb-2 text-left text-sm font-bold text-gris">{c}</th>)}</tr>
        </thead>
        <tbody>
          {semanas.map((s, i) => (
            <tr key={i}>
              {s.map((iso, j) => (
                <td key={j} className={`h-28 border border-borde p-1.5 align-top ${iso ? "bg-white" : "bg-neutro"}`}>
                  {iso && (
                    <>
                      <span aria-current={iso === hoy ? "date" : undefined}
                        className={`inline-flex size-7 items-center justify-center rounded-full text-sm font-bold ${iso === hoy ? "bg-scout text-white" : "text-gris"}`}>
                        {Number(iso.slice(8))}
                      </span>
                      <ul className="mt-1 space-y-1">
                        {delDia(iso).map((e) => {
                          const contenido = <><span aria-hidden="true" className="mr-1 inline-block size-2 rounded-full ring-1 ring-black/30" style={{ backgroundColor: e.color }} />{e.titulo}{e.cancelado && <span className="sr-only"> (cancelado)</span>}</>;
                          const clase = `block truncate rounded-sm bg-scout-claro px-1.5 py-0.5 text-[0.8125rem] font-semibold leading-snug text-scout-oscuro ${e.cancelado ? "line-through opacity-70" : ""}`;
                          return (
                            <li key={e.id} title={e.titulo}>
                              {e.href ? <Link href={e.href} className={`${clase} hover:underline`}>{contenido}</Link> : <span className={clase}>{contenido}</span>}
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {/* Teléfonos: lista del mes */}
      <ul className="space-y-2 md:hidden">
        {delMes.length === 0 && <li className="tarjeta p-4 text-gris">No hay eventos este mes.</li>}
        {delMes.map((e) => {
          const contenido = (
            <>
              <span className="text-sm font-bold text-scout-medio">{e.inicio === e.fin ? Number(e.inicio.slice(8)) : `${Number(e.inicio.slice(8))}–${Number(e.fin.slice(8))}`} {e.inicio.slice(0, 7) !== clave || e.fin.slice(0, 7) !== clave ? "(varios meses)" : ""}</span>
              <span className={`block font-bold ${e.cancelado ? "line-through" : ""}`}>{e.titulo}{e.cancelado && " · cancelado"}</span>
              {e.detalle && <span className="block text-[0.9375rem] text-gris">{e.detalle}</span>}
            </>
          );
          return (
            <li key={e.id} className="tarjeta flex gap-3 p-4" style={{ borderLeft: `6px solid ${e.color}` }}>
              {e.href ? <Link href={e.href} className="min-w-0 hover:underline">{contenido}</Link> : <div className="min-w-0">{contenido}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
