"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Departamento, Distrito, Grupo } from "@/types";
import { normalizar } from "@/lib/formato";
import TarjetaGrupo from "./TarjetaGrupo";

// Leaflet usa `window`: solo se carga en el navegador.
const MapaGrupos = dynamic(() => import("./MapaGrupos"), {
  ssr: false,
  loading: () => <div className="h-80 w-full animate-pulse rounded-3xl bg-scout-claro sm:h-[26rem]" aria-label="Cargando mapa" />,
});

export default function DirectorioGrupos({ grupos, departamentos, distritos }:
  { grupos: Grupo[]; departamentos: Departamento[]; distritos: Distrito[] }) {
  const [departamentoId, setDepartamentoId] = useState("");
  const [texto, setTexto] = useState("");

  const nombreDep = (id: string) => departamentos.find((d) => d.id === id)?.nombre;
  const nombreDis = (id: string) => distritos.find((d) => d.id === id)?.nombre;

  // Mismo criterio que getGrupos({ departamentoId, texto }), sin tildes.
  const t = normalizar(texto.trim());
  const filtrados = grupos.filter((g) =>
    (!departamentoId || g.departamentoId === departamentoId) &&
    (!t || normalizar(`${g.numero} ${g.nombre ?? ""} ${g.lugarReunion ?? ""} ${nombreDis(g.distritoId) ?? ""}`).includes(t)));

  const conGrupos = departamentos.filter((d) => grupos.some((g) => g.departamentoId === d.id));
  const puntos = conGrupos.map((d) => ({
    departamento: d,
    grupos: grupos.filter((g) => g.departamentoId === d.id).map((g) => ({ numero: g.numero, nombre: g.nombre })),
  }));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
      <div className="lg:sticky lg:top-20 lg:self-start">
        <MapaGrupos puntos={puntos} seleccionado={departamentoId}
          alElegir={(id) => setDepartamentoId(id === departamentoId ? "" : id)} />
        <p className="mt-2 text-sm text-gris">
          Los grupos se muestran en el centro de su departamento. Toca un círculo para filtrar.
        </p>
      </div>

      <div>
        <div role="search" className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="departamento" className="block text-sm font-bold">Departamento</label>
            <select id="departamento" value={departamentoId} onChange={(e) => setDepartamentoId(e.target.value)}
              className="mt-1 h-12 w-full rounded-xl border-2 border-black/15 bg-white px-3">
              <option value="">Todos ({grupos.length})</option>
              {conGrupos.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nombre} ({grupos.filter((g) => g.departamentoId === d.id).length})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="buscar-grupo" className="block text-sm font-bold">Buscar</label>
            <input id="buscar-grupo" type="search" value={texto} onChange={(e) => setTexto(e.target.value)}
              placeholder="Número, nombre o lugar"
              className="mt-1 h-12 w-full rounded-xl border-2 border-black/15 px-3" />
          </div>
        </div>

        <p className="mt-4 font-semibold" aria-live="polite">
          {filtrados.length === 1 ? "1 grupo" : `${filtrados.length} grupos`}
          {departamentoId && ` en ${nombreDep(departamentoId)}`}
        </p>

        {filtrados.length > 0 ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {filtrados.map((g) => (
              <TarjetaGrupo key={g.id} grupo={g} departamento={nombreDep(g.departamentoId)} distrito={nombreDis(g.distritoId)} />
            ))}
          </div>
        ) : (
          <div className="mt-3 rounded-2xl bg-scout-claro p-6">
            <p className="font-bold">No encontramos grupos con esa búsqueda.</p>
            <button type="button" onClick={() => { setTexto(""); setDepartamentoId(""); }}
              className="btn mt-3 border-2 border-scout text-scout hover:bg-white">Ver todos los grupos</button>
          </div>
        )}
      </div>
    </div>
  );
}
