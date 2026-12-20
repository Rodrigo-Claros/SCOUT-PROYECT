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
        <legend className="font-titulo font-bold">Filtra por categoría</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          <Chip activo={!filtro} onClick={() => setFiltro("")}>Todas</Chip>
          {usadas.map((c) => (
            <Chip key={c.id} activo={filtro === c.id} onClick={() => setFiltro(filtro === c.id ? "" : c.id)}>
              <PuntoColor color={c.color} />
              {c.nombre}
            </Chip>
          ))}
        </div>
      </fieldset>

      <p className="mt-5 font-semibold" aria-live="polite">
        {visibles.length + sinFechaVisibles.length} eventos{filtro && ` · ${cat(filtro)?.nombre}`}
      </p>

      <div className="mt-4 space-y-10">
        {meses.map(([clave, lista]) => (
          <section key={clave} aria-labelledby={`mes-${clave}`}>
            <h2 id={`mes-${clave}`} className="sticky top-16 z-10 -mx-1 bg-white/95 px-1 py-2 text-xl font-extrabold text-scout backdrop-blur">
              {nombreMes(clave)}
            </h2>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {lista.map((e) => <TarjetaEvento key={e.id} evento={e} categoria={cat(e.categoria)} />)}
            </div>
          </section>
        ))}

        {sinFechaVisibles.length > 0 && (
          <section aria-labelledby="mes-sin-fecha">
            <h2 id="mes-sin-fecha" className="text-xl font-extrabold text-scout">Fechas por confirmar</h2>
            <p className="mt-1 text-gris">Eventos anunciados sin fecha publicada todavía.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {sinFechaVisibles.map((e) => <TarjetaEvento key={e.id} evento={e} categoria={cat(e.categoria)} />)}
            </div>
          </section>
        )}

        {meses.length === 0 && sinFechaVisibles.length === 0 && (
          <p className="rounded-2xl bg-scout-claro p-5">No hay eventos en esta categoría.</p>
        )}
      </div>
    </>
  );
}

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={activo} onClick={onClick}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-sm font-semibold transition-colors ${
        activo ? "border-scout bg-scout text-white" : "border-black/15 bg-white text-tinta hover:border-scout"}`}>
      {children}
    </button>
  );
}
