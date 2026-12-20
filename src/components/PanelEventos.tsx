"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { CategoriaEvento, Evento } from "@/types";
import { estadoEvento, formatRango, hoyEnElSalvador, MESES_CORTOS, nombreMes, type EstadoEvento } from "@/lib/formato";
import Icono, { CirculoIcono } from "./Icono";
import { Etiqueta } from "./ui";

const PESTANAS: { id: EstadoEvento; titulo: string; vacio: string }[] = [
  { id: "proximo", titulo: "Próximos", vacio: "No hay eventos vigentes publicados" },
  { id: "en-curso", titulo: "En desarrollo", vacio: "No hay actividades en desarrollo" },
  { id: "finalizado", titulo: "Finalizados", vacio: "No hay eventos finalizados" },
];
const ETIQUETA = {
  proximo: <Etiqueta tono="solido">Próximo</Etiqueta>,
  "en-curso": <Etiqueta tono="medio">En desarrollo</Etiqueta>,
  finalizado: <Etiqueta>Finalizado</Etiqueta>,
};
const MAXIMO = 5;
const sinSuscripcion = () => () => {};

export default function PanelEventos({ hoyServidor, eventos, anunciados, categorias }:
  { hoyServidor: string; eventos: Evento[]; anunciados: Evento[]; categorias: CategoriaEvento[] }) {
  // La página puede venir de la caché: en el navegador manda la fecha real.
  const hoy = useSyncExternalStore(sinSuscripcion, hoyEnElSalvador, () => hoyServidor);
  const [pestana, setPestana] = useState<EstadoEvento>("proximo");
  const delEstado = eventos.filter((e) => estadoEvento(e, hoy) === pestana);
  // Finalizados: del más reciente al más antiguo.
  const lista = (pestana === "finalizado" ? delEstado.toReversed() : delEstado).slice(0, MAXIMO);
  const actual = PESTANAS.find((p) => p.id === pestana)!;

  const conFlechas = (e: React.KeyboardEvent) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    const i = (PESTANAS.findIndex((p) => p.id === pestana) + paso + PESTANAS.length) % PESTANAS.length;
    setPestana(PESTANAS[i].id);
    document.getElementById(`pestana-${PESTANAS[i].id}`)?.focus();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start">
      <MiniCalendario hoy={hoy} eventos={eventos} />
      <div>
        <div role="tablist" aria-label="Estado de los eventos" onKeyDown={conFlechas} className="flex border-b-2 border-borde">
          {PESTANAS.map((p) => {
            const activa = p.id === pestana;
            return (
              <button key={p.id} id={`pestana-${p.id}`} type="button" role="tab" aria-selected={activa} aria-controls="panel-eventos"
                tabIndex={activa ? 0 : -1} onClick={() => setPestana(p.id)}
                className={`-mb-0.5 min-h-12 border-b-3 px-2 text-[0.9375rem] font-bold max-sm:flex-1 sm:px-4.5 sm:text-[1.0625rem] ${
                  activa ? "border-scout text-scout" : "border-transparent text-gris hover:text-scout"}`}>
                {p.titulo}
              </button>
            );
          })}
        </div>

        <div id="panel-eventos" role="tabpanel" aria-labelledby={`pestana-${pestana}`} className="mt-4.5">
          {lista.length > 0 ? (
            <ul>
              {lista.map((e) => <FilaEvento key={e.id} evento={e} estado={pestana} categoria={categorias.find((c) => c.id === e.categoria)?.nombre} />)}
            </ul>
          ) : (
            <div className="tarjeta flex gap-5 p-5 sm:p-8">
              <CirculoIcono nombre="calendario" className="size-14 max-sm:hidden" />
              <div>
                <h3 className="titulo-bloque sm:text-2xl">{actual.vacio}</h3>
                <p className="mt-2 max-w-[52ch] text-gris">
                  Cuando la Asociación publique actividades aparecerán aquí con fecha, lugar y enlace de inscripción. Los eventos anteriores se conservan en «Finalizados».
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <button type="button" onClick={() => setPestana("finalizado")} className="btn btn-secundario">Ver eventos finalizados</button>
                  <Link href="/contacto" className="enlace">Preguntar a la oficina</Link>
                </div>
              </div>
            </div>
          )}
          {pestana === "proximo" && anunciados.length > 0 && (
            <ul className="mt-2">
              {anunciados.map((e) => <FilaEvento key={e.id} evento={e} estado="proximo" categoria="Internacional" />)}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function FilaEvento({ evento: e, estado, categoria }: { evento: Evento; estado: EstadoEvento; categoria?: string }) {
  const [anio, mes] = (e.fechaInicio ?? String(e.anio ?? "")).split("-");
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-borde py-4">
      <span aria-hidden="true" className={`flex w-19 shrink-0 flex-col items-center rounded-sm py-2.5 leading-[1.1] ${estado === "finalizado" ? "bg-neutro text-gris" : "bg-lavanda text-scout"}`}>
        <span className="text-sm font-bold uppercase">{mes ? MESES_CORTOS[Number(mes) - 1] : "Año"}</span>
        <span className="font-titulo text-[1.625rem] font-extrabold">{anio}</span>
      </span>
      <span className="min-w-0 flex-[1_1_12rem]">
        <span className="block text-lg font-bold leading-snug">{e.titulo}</span>
        <span className="text-[0.9375rem] text-gris">
          {[formatRango(e.fechaInicio, e.fechaFin, true), e.lugar, categoria].filter(Boolean).join(" · ")}
        </span>
      </span>
      {e.fechaInicio ? ETIQUETA[estado] : <Etiqueta tono="pendiente">Por confirmar</Etiqueta>}
    </li>
  );
}

const DIAS = [["L", "Lunes"], ["M", "Martes"], ["M", "Miércoles"], ["J", "Jueves"], ["V", "Viernes"], ["S", "Sábado"], ["D", "Domingo"]];
const PUNTO: Record<EstadoEvento, string> = {
  proximo: "bg-scout", "en-curso": "border-3 border-scout-medio", finalizado: "bg-[#8a80a0]",
};

function MiniCalendario({ hoy, eventos }: { hoy: string; eventos: Evento[] }) {
  const [salto, setSalto] = useState(0); // meses respecto al actual
  const [a, m] = hoy.split("-").map(Number);
  const primero = new Date(Date.UTC(a, m - 1 + salto, 1));
  const clave = primero.toISOString().slice(0, 7);
  const hueco = (primero.getUTCDay() + 6) % 7; // la semana empieza en lunes
  const total = new Date(Date.UTC(primero.getUTCFullYear(), primero.getUTCMonth() + 1, 0)).getUTCDate();
  const celdas = [...Array<null>(hueco).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (celdas.length % 7) celdas.push(null);
  const semanas = Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
  const boton = "flex size-11 items-center justify-center rounded-sm border border-borde text-scout hover:bg-scout-claro";

  return (
    <div className="tarjeta hidden p-6 md:block">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" aria-label="Mes anterior" onClick={() => setSalto(salto - 1)} className={boton}><Icono nombre="izquierda" grosor={2.2} className="size-4.5" /></button>
        <p aria-live="polite" className="font-titulo text-[1.3125rem] font-bold text-scout-oscuro font-stretch-[110%]">{nombreMes(clave)}</p>
        <button type="button" aria-label="Mes siguiente" onClick={() => setSalto(salto + 1)} className={boton}><Icono nombre="derecha" grosor={2.2} className="size-4.5" /></button>
      </div>
      <table className="w-full table-fixed text-center text-base">
        <caption className="sr-only">Eventos de {nombreMes(clave)}</caption>
        <thead>
          <tr>{DIAS.map(([d, nombre]) => <th key={nombre} scope="col" abbr={nombre} className="py-1.5 text-sm font-bold text-gris">{d}</th>)}</tr>
        </thead>
        <tbody>
          {semanas.map((s, i) => (
            <tr key={i}>
              {s.map((d, j) => {
                const iso = d ? `${clave}-${String(d).padStart(2, "0")}` : "";
                const delDia = d ? eventos.filter((e) => e.fechaInicio! <= iso && (e.fechaFin ?? e.fechaInicio!) >= iso) : [];
                const esHoy = iso === hoy;
                return (
                  <td key={j} className="p-0.5">
                    {d && (
                      <span title={delDia.map((e) => e.titulo).join(" · ") || undefined} aria-current={esHoy ? "date" : undefined}
                        className={`relative flex h-11 items-center justify-center rounded-sm border-2 ${
                          esHoy ? "border-scout font-extrabold text-scout" : "border-transparent"} ${delDia.length ? "bg-scout-claro font-bold" : ""}`}>
                        {d}
                        {delDia.length > 0 && (
                          <>
                            <span aria-hidden="true" className={`absolute bottom-1 size-2 rounded-full ${PUNTO[estadoEvento(delDia[0], hoy)]}`} />
                            <span className="sr-only">: {delDia.map((e) => e.titulo).join(", ")}</span>
                          </>
                        )}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-4.5 flex flex-wrap gap-x-4.5 gap-y-2 border-t border-borde pt-4 text-[0.9375rem] text-gris">
        {([["Próximo", `rounded-full ${PUNTO.proximo}`], ["En desarrollo", `rounded-full ${PUNTO["en-curso"]}`], ["Finalizado", `rounded-full ${PUNTO.finalizado}`], ["Hoy", "rounded-[3px] border-2 border-scout"]]).map(([t, c]) => (
          <li key={t} className="flex items-center gap-2"><span aria-hidden="true" className={`size-3 ${c}`} />{t}</li>
        ))}
      </ul>
    </div>
  );
}
