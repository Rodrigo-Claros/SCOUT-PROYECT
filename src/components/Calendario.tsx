"use client";

import { useState, useSyncExternalStore } from "react";
import type { CategoriaEvento, Evento } from "@/types";
import { moverMes } from "@/lib/fecha-sv";
import { agruparPorMes, formatRango, hoyEnElSalvador, nombreMes } from "@/lib/formato";
import CuadriculaMes from "./CuadriculaMes";
import Icono from "./Icono";
import { PuntoColor, TarjetaEvento } from "./ui";

const sinSuscripcion = () => () => {};

export default function Calendario({ eventos, sinFecha, categorias, hoyServidor }:
  { eventos: Evento[]; sinFecha: Evento[]; categorias: CategoriaEvento[]; hoyServidor: string }) {
  // La página puede venir de la caché: en el navegador manda la fecha real.
  const hoy = useSyncExternalStore(sinSuscripcion, hoyEnElSalvador, () => hoyServidor);
  const [filtro, setFiltro] = useState("");
  const [vista, setVista] = useState<"lista" | "mes">("lista");
  const [salto, setSalto] = useState(0);
  const mes = moverMes(hoy.slice(0, 7), salto);
  const cat = (id: string) => categorias.find((c) => c.id === id);
  const usadas = categorias.filter((c) => [...eventos, ...sinFecha].some((e) => e.categoria === c.id));

  const visibles = eventos.filter((e) => !filtro || e.categoria === filtro);
  const sinFechaVisibles = sinFecha.filter((e) => !filtro || e.categoria === filtro);
  const meses = agruparPorMes(visibles);

  return (
    <>
      <fieldset>
        <legend className="font-bold">Filtra por categoría</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" aria-pressed={!filtro} onClick={() => setFiltro("")} className="chip">Todas</button>
          {usadas.map((c) => (
            <button key={c.id} type="button" aria-pressed={filtro === c.id} onClick={() => setFiltro(filtro === c.id ? "" : c.id)} className="chip">
              <PuntoColor color={c.color} />
              {c.nombre}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold" aria-live="polite">
          {visibles.length + sinFechaVisibles.length} eventos{filtro && ` · ${cat(filtro)?.nombre}`}
        </p>
        <div role="group" aria-label="Vista del calendario" className="flex gap-2">
          <button type="button" aria-pressed={vista === "lista"} onClick={() => setVista("lista")} className="chip">Lista</button>
          <button type="button" aria-pressed={vista === "mes"} onClick={() => setVista("mes")} className="chip">Mes</button>
        </div>
      </div>

      {vista === "mes" && (
        <div className="mt-6">
          <CuadriculaMes clave={mes} hoy={hoy}
            eventos={visibles.map((e) => ({
              id: e.id, titulo: e.titulo, inicio: e.fechaInicio!, fin: e.fechaFin ?? e.fechaInicio!,
              color: cat(e.categoria)?.color ?? "#8a80a0", cancelado: e.cancelado,
              detalle: [formatRango(e.fechaInicio, e.fechaFin), e.horario, e.lugar].filter(Boolean).join(" · "),
            }))}
            navegacion={
              <div className="flex gap-2">
                <button type="button" onClick={() => setSalto(salto - 1)} className="btn btn-secundario min-h-11 px-3" aria-label="Mes anterior">
                  <Icono nombre="izquierda" grosor={2.2} className="size-4.5" />
                </button>
                <button type="button" onClick={() => setSalto(0)} className="btn btn-secundario min-h-11 px-3">Hoy</button>
                <button type="button" onClick={() => setSalto(salto + 1)} className="btn btn-secundario min-h-11 px-3" aria-label="Mes siguiente">
                  <Icono nombre="derecha" grosor={2.2} className="size-4.5" />
                </button>
              </div>
            } />
        </div>
      )}

      <div className={`mt-4 space-y-12 ${vista === "mes" ? "hidden" : ""}`}>
        {meses.map(([clave, lista]) => (
          <section key={clave} aria-labelledby={`mes-${clave}`}>
            <h2 id={`mes-${clave}`} className="titulo-bloque sticky top-16 z-10 border-b-2 border-scout bg-white py-3 text-2xl xl:top-18">{nombreMes(clave)}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {lista.map((e) => <TarjetaEvento key={e.id} evento={e} categoria={cat(e.categoria)} />)}
            </div>
          </section>
        ))}

        {sinFechaVisibles.length > 0 && (
          <section aria-labelledby="mes-sin-fecha">
            <h2 id="mes-sin-fecha" className="titulo-bloque border-b-2 border-scout py-3 text-2xl">Fechas por confirmar</h2>
            <p className="mt-3 text-gris">Eventos anunciados sin fecha publicada todavía.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {sinFechaVisibles.map((e) => <TarjetaEvento key={e.id} evento={e} categoria={cat(e.categoria)} />)}
            </div>
          </section>
        )}

        {meses.length === 0 && sinFechaVisibles.length === 0 && <p className="tarjeta p-5">No hay eventos en esta categoría.</p>}
      </div>
    </>
  );
}
