"use client";

import { useState } from "react";
import type { CategoriaDocumento, Documento } from "@/types";
import { formatFecha, normalizar } from "@/lib/formato";
import Icono from "./Icono";
import { Etiqueta, MosaicoPdf } from "./ui";

/** Biblioteca de documentos. En la portada recibe solo vigentes y un `limite`. */
export default function Biblioteca({ documentos, categorias, limite, encabezado }:
  { documentos: Documento[]; categorias: CategoriaDocumento[]; limite?: number; encabezado?: React.ReactNode }) {
  const [categoria, setCategoria] = useState("");
  const [soloVigentes, setSoloVigentes] = useState(true);
  const [texto, setTexto] = useState("");

  // Mismo criterio que getDocumentos({ categoria, soloVigentes, texto }), sin tildes.
  const t = normalizar(texto.trim());
  const base = documentos.filter((d) => (!soloVigentes || d.vigente) && (!t || normalizar(d.titulo).includes(t)));
  const encontrados = base.filter((d) => !categoria || d.categoria === categoria);
  const visibles = limite ? encontrados.slice(0, limite) : encontrados;
  const conDocs = categorias.filter((c) => documentos.some((d) => d.categoria === c.id));
  const nombreCat = (id: string) => categorias.find((c) => c.id === id)?.nombre ?? id;
  const contar = (id: string) => base.filter((d) => d.categoria === id).length;
  const hayHistoricos = documentos.some((d) => !d.vigente);

  const opcion = (id: string, nombre: string, cantidad: number) => (
    <button key={id} type="button" aria-pressed={categoria === id} onClick={() => setCategoria(id)} disabled={cantidad === 0 && categoria !== id}
      className={`min-h-11 shrink-0 whitespace-nowrap border-scout px-3.5 text-left text-base font-bold disabled:cursor-not-allowed disabled:text-gris max-lg:rounded-full max-lg:border lg:rounded-r-sm lg:border-l-3 lg:text-[1.0625rem] ${
        categoria === id ? "bg-scout text-white lg:bg-lavanda lg:text-scout" : "max-lg:border-[#c9b8ea] max-lg:bg-white max-lg:text-scout lg:border-transparent lg:enabled:hover:bg-lavanda/60"}`}>
      {nombre} <span className="font-normal">({cantidad})</span>
    </button>
  );

  return (
    <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <div className="min-w-0">
        {encabezado}
        <div role="group" aria-label="Categorías" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-0.5 lg:px-0">
          {opcion("", "Todos los documentos", base.length)}
          {conDocs.map((c) => opcion(c.id, c.nombre, contar(c.id)))}
        </div>
      </div>

      <div className="min-w-0">
        <div role="search" className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <label htmlFor="buscar-doc" className="font-bold">Buscar documento</label>
          <input id="buscar-doc" type="search" value={texto} onChange={(e) => setTexto(e.target.value)}
            placeholder="Nombre del manual, reglamento o formulario" className="campo min-w-0 flex-[1_1_16rem]" />
          {hayHistoricos && (
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold">
              <input type="checkbox" checked={soloVigentes} onChange={(e) => setSoloVigentes(e.target.checked)} className="size-5.5 accent-scout" />
              Solo vigentes
            </label>
          )}
        </div>

        <p className={limite ? "sr-only" : "mt-4 font-semibold"} aria-live="polite">
          {encontrados.length === 1 ? "1 documento" : `${encontrados.length} documentos`}
        </p>

        {visibles.length > 0 ? (
          <ul className="tarjeta mt-3.5 divide-y divide-neutro px-4 sm:px-5.5">
            {visibles.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-x-4.5 gap-y-3 py-4">
                <MosaicoPdf />
                <div className="min-w-0 flex-[1_1_14rem] leading-snug">
                  <h3 className="font-sans text-lg font-bold text-scout-oscuro">{d.titulo}</h3>
                  <p className="text-[0.9375rem] text-gris">
                    {nombreCat(d.categoria)} · <time dateTime={d.fechaPublicacion}>{formatFecha(d.fechaPublicacion)}</time>
                  </p>
                  {d.notaVigencia && <p className="mt-1 text-[0.9375rem] font-semibold">{d.notaVigencia}</p>}
                </div>
                {!d.vigente && <Etiqueta>Histórico</Etiqueta>}
                <a href={d.url} target="_blank" rel="noopener noreferrer" className="btn btn-secundario max-sm:w-full">
                  <Icono nombre="descargar" grosor={2} className="size-4.5" />
                  Descargar<span className="sr-only"> {d.titulo} (PDF, se abre en otra pestaña)</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="tarjeta mt-3.5 p-6">
            <p className="font-bold">No hay documentos con esos filtros.</p>
            {soloVigentes && hayHistoricos && (
              <button type="button" onClick={() => setSoloVigentes(false)} className="btn btn-secundario mt-3">Incluir documentos históricos</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
