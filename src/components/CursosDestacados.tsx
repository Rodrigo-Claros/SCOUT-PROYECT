"use client";

import Link from "next/link";
import { useState } from "react";
import type { Curso, EstadoCurso } from "@/types";
import TarjetaCurso from "./TarjetaCurso";

const FILTROS: [EstadoCurso | "", string][] = [
  ["", "Todos"], ["proximamente", "Próximamente"], ["abierto", "Inscripciones abiertas"], ["en-curso", "En curso"], ["finalizado", "Finalizado"],
];

export default function CursosDestacados({ cursos }: { cursos: Curso[] }) {
  const [filtro, setFiltro] = useState<EstadoCurso | "">("");
  const visibles = cursos.filter((c) => !filtro || c.estado === filtro);

  return (
    <>
      <div role="group" aria-label="Filtrar por estado" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {FILTROS.map(([id, texto]) => (
          <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)} className="chip">{texto}</button>
        ))}
      </div>
      <div aria-live="polite" className="mt-6">
        {visibles.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {visibles.map((c) => <TarjetaCurso key={c.id} curso={c} nivel="h4" />)}
            <Link href="/adultos/cursos" className="sobre-morado flex min-h-52 flex-col justify-between gap-6 rounded-lg bg-scout p-7 lg:col-span-2 text-white hover:bg-scout-hover">
              <span className="font-titulo text-[1.875rem] font-extrabold leading-[1.05] font-stretch-[112%]">Catálogo completo de formación</span>
              <span>
                <span className="block text-base text-sobre-morado">Todos los niveles, requisitos y datos de pago.</span>
                <span className="mt-3 block font-bold">Ir al catálogo <span aria-hidden="true">→</span></span>
              </span>
            </Link>
          </div>
        ) : (
          <div className="rounded-lg border border-borde bg-scout-claro p-7">
            <p className="text-xl font-bold text-scout-oscuro">Ningún curso tiene confirmado el estado «{FILTROS.find(([id]) => id === filtro)![1]}».</p>
            <p className="mt-1 text-gris">La Asociación aún no publica fechas ni estados. Se mostrarán aquí cuando los confirme.</p>
          </div>
        )}
      </div>
    </>
  );
}
