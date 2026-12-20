"use client";

import { useState } from "react";
import type { CategoriaDocumento, Documento } from "@/types";
import { formatFecha, normalizar } from "@/lib/formato";
import { Etiqueta } from "./ui";

export default function Biblioteca({ documentos, categorias }: { documentos: Documento[]; categorias: CategoriaDocumento[] }) {
  const [categoria, setCategoria] = useState("");
  const [soloVigentes, setSoloVigentes] = useState(true);
  const [texto, setTexto] = useState("");

  // Mismo criterio que getDocumentos({ categoria, soloVigentes, texto }), sin tildes.
  const t = normalizar(texto.trim());
  const base = documentos.filter((d) => (!soloVigentes || d.vigente) && (!t || normalizar(d.titulo).includes(t)));
  const visibles = base.filter((d) => !categoria || d.categoria === categoria);
  const conDocs = categorias.filter((c) => documentos.some((d) => d.categoria === c.id));
  const nombreCat = (id: string) => categorias.find((c) => c.id === id)?.nombre ?? id;
  const contar = (id: string) => base.filter((d) => d.categoria === id).length;

  return (
    <>
      <div role="search" className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label htmlFor="buscar-doc" className="block text-sm font-bold">Buscar documento</label>
          <input id="buscar-doc" type="search" value={texto} onChange={(e) => setTexto(e.target.value)}
            placeholder="Ej.: manual, reglamento, memoria"
            className="mt-1 h-12 w-full rounded-xl border-2 border-black/15 px-3" />
        </div>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 font-semibold">
          <button type="button" role="switch" aria-checked={soloVigentes} onClick={() => setSoloVigentes(!soloVigentes)}
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${soloVigentes ? "bg-scout" : "bg-gray-400"}`}>
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${soloVigentes ? "left-7" : "left-1"}`} />
          </button>
          Solo vigentes
        </label>
      </div>

      <fieldset className="mt-5">
        <legend className="sr-only">Categoría</legend>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip activo={!categoria} onClick={() => setCategoria("")}>Todas ({base.length})</Chip>
          {conDocs.map((c) => (
            <Chip key={c.id} activo={categoria === c.id} onClick={() => setCategoria(categoria === c.id ? "" : c.id)} deshabilitado={contar(c.id) === 0}>
              {c.nombre} ({contar(c.id)})
            </Chip>
          ))}
        </div>
      </fieldset>

      <p className="mt-4 font-semibold" aria-live="polite">
        {visibles.length === 1 ? "1 documento" : `${visibles.length} documentos`}
      </p>

      {visibles.length > 0 ? (
        <ul className="mt-3 divide-y divide-black/10 rounded-2xl border border-black/10">
          {visibles.map((d) => (
            <li key={d.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="font-titulo font-bold leading-snug">{d.titulo}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gris">
                  <span>{nombreCat(d.categoria)}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={d.fechaPublicacion}>{formatFecha(d.fechaPublicacion)}</time>
                  {d.vigente ? <Etiqueta tono="ok">Vigente</Etiqueta> : <Etiqueta>Histórico</Etiqueta>}
                </p>
                {d.notaVigencia && <p className="mt-1 text-sm text-amber-900">{d.notaVigencia}</p>}
              </div>
              <a href={d.url} target="_blank" rel="noopener noreferrer"
                className="btn shrink-0 border-2 border-scout text-scout hover:bg-scout-claro">
                Descargar PDF<span className="sr-only">: {d.titulo} (se abre en otra pestaña)</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 rounded-2xl bg-scout-claro p-6">
          <p className="font-bold">No hay documentos con esos filtros.</p>
          {soloVigentes && (
            <button type="button" onClick={() => setSoloVigentes(false)} className="btn mt-3 border-2 border-scout text-scout hover:bg-white">
              Incluir documentos históricos
            </button>
          )}
        </div>
      )}
    </>
  );
}

function Chip({ activo, onClick, deshabilitado, children }:
  { activo: boolean; onClick: () => void; deshabilitado?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={activo} onClick={onClick} disabled={deshabilitado && !activo}
      className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border-2 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        activo ? "border-scout bg-scout text-white" : "border-black/15 bg-white text-tinta hover:border-scout"}`}>
      {children}
    </button>
  );
}
