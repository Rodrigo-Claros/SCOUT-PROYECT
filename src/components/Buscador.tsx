"use client";

import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { ResultadoBusqueda } from "@/types";
import { normalizar } from "@/lib/formato";
import { Etiqueta } from "./ui";

const MAXIMO = 60;

export default function Buscador({ indice }: { indice: ResultadoBusqueda[] }) {
  const q = useSearchParams().get("q")?.trim() ?? "";
  const palabras = normalizar(q).split(/\s+/).filter(Boolean);
  const resultados = palabras.length === 0 ? [] : indice.filter((r) => {
    const texto = normalizar(`${r.tipo} ${r.titulo} ${r.detalle ?? ""}`);
    return palabras.every((p) => texto.includes(p));
  });

  return (
    <>
      <Form action="/buscar" role="search" className="flex max-w-3xl flex-wrap items-center gap-3">
        <label htmlFor="busqueda" className="font-bold">Buscar</label>
        <input key={q} id="busqueda" name="q" type="search" defaultValue={q} required placeholder="Cursos, manuales, noticias, eventos…"
          className="campo min-w-0 flex-[1_1_16rem]" />
        <button type="submit" className="btn btn-principal max-sm:w-full">Buscar</button>
      </Form>

      <p className="mt-6 font-semibold" aria-live="polite">
        {!q ? "Escribe qué buscas: un grupo, un manual, un evento…"
          : resultados.length === 0 ? `No encontramos resultados para «${q}».`
          : `${resultados.length} ${resultados.length === 1 ? "resultado" : "resultados"} para «${q}»${resultados.length > MAXIMO ? ` (se muestran los primeros ${MAXIMO})` : ""}`}
      </p>

      {resultados.length > 0 && (
        <ul className="mt-3 max-w-4xl border-t-2 border-scout">
          {resultados.slice(0, MAXIMO).map((r, i) => {
            const contenido = (
              <>
                <span className="w-28 shrink-0"><Etiqueta tono="lavanda">{r.tipo}</Etiqueta></span>
                <span className="min-w-0 flex-[1_1_14rem]">
                  <span className="block font-bold text-scout group-hover:underline">
                    {r.titulo}{r.externo && <><span aria-hidden="true"> ↗</span><span className="sr-only"> (se abre en otra pestaña)</span></>}
                  </span>
                  {r.detalle && <span className="text-[0.9375rem] text-gris">{r.detalle}</span>}
                </span>
              </>
            );
            const clase = "group flex flex-wrap items-center gap-x-4 gap-y-1 py-3.5";
            return (
              <li key={`${r.href}-${i}`} className="border-b border-borde">
                {r.externo
                  ? <a href={r.href} target="_blank" rel="noopener noreferrer" className={clase}>{contenido}</a>
                  : <Link href={r.href} className={clase}>{contenido}</Link>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
