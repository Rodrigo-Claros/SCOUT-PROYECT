"use client";

import { useState } from "react";
import type { CategoriaEvento, Evento } from "@/types";
import { agruparPorMes, nombreMes } from "@/lib/formato";
import { PuntoColor, TarjetaEvento } from "./ui";

export default function Calendario({ eventos, sinFecha, categorias }:
  { eventos: Evento[]; sinFecha: Evento[]; categorias: CategoriaEvento[] }) {
  const [filtro, setFiltro] = useState("");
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

      <p className="mt-5 font-semibold" aria-live="polite">
        {visibles.length + sinFechaVisibles.length} eventos{filtro && ` · ${cat(filtro)?.nombre}`}
      </p>

      <div className="mt-4 space-y-12">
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
