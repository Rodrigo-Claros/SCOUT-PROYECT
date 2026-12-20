import Link from "next/link";
import type { Grupo } from "@/types";
import { formatHora, nombreDia } from "@/lib/formato";
import { Etiqueta } from "./ui";

export default function TarjetaGrupo({ grupo: g, departamento, distrito }:
  { grupo: Grupo; departamento?: string; distrito?: string }) {
  return (
    <article className="tarjeta flex flex-col p-5">
      <div className="flex items-start gap-3.5">
        <span className="flex h-12 min-w-12 shrink-0 items-center justify-center rounded-sm bg-scout px-2 font-titulo text-lg font-extrabold text-white">
          <span className="sr-only">Grupo número </span>{g.numero}
        </span>
        <div className="min-w-0">
          <h3 className="titulo-bloque">{g.nombre ?? <span className="text-gris">Nombre por confirmar</span>}</h3>
          <p className="mt-0.5 text-[0.9375rem] text-gris">{[departamento, distrito && (distrito.startsWith("Distrito") ? distrito : `Distrito ${distrito}`)].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <dl className="mb-3 mt-4 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1 border-t border-neutro pt-3 text-base">
        <dt className="text-gris">Lugar</dt>
        <dd className="font-semibold">{g.lugarReunion ?? "Por confirmar"}</dd>
        <dt className="text-gris">Horario</dt>
        <dd className="font-semibold">
          {g.horario ? `${nombreDia(g.horario.dia)}, ${formatHora(g.horario.inicio)} a ${formatHora(g.horario.fin)}` : "Por confirmar"}
        </dd>
      </dl>
      {g.horario && !g.horario.confirmado && <div><Etiqueta tono="pendiente">Horario por confirmar</Etiqueta></div>}
      <Link href={`/grupos/${g.numero}`} className="enlace mt-auto self-start pt-2">
        Ver ficha<span className="sr-only"> del grupo {g.numero}</span> <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
