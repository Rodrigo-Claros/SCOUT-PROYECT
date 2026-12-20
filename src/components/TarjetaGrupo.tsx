import Link from "next/link";
import type { Grupo } from "@/types";
import { formatHora, nombreDia } from "@/lib/formato";
import { Etiqueta } from "./ui";

export default function TarjetaGrupo({ grupo: g, departamento, distrito }:
  { grupo: Grupo; departamento?: string; distrito?: string }) {
  return (
    <article className="flex flex-col rounded-2xl border border-black/10 bg-white p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-12 min-w-12 shrink-0 items-center justify-center rounded-xl bg-scout px-2 font-titulo text-lg font-extrabold text-white">
          <span className="sr-only">Grupo número </span>{g.numero}
        </span>
        <div className="min-w-0">
          <h3 className="font-titulo text-lg font-bold leading-snug">
            {g.nombre ?? <span className="text-gris">Nombre por confirmar</span>}
          </h3>
          <p className="text-sm text-gris">{[departamento, distrito && `Distrito ${distrito}`].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <dl className="mt-4 space-y-2 text-[0.95rem]">
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-semibold text-gris">Lugar</dt>
          <dd>{g.lugarReunion ?? "Por confirmar"}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-semibold text-gris">Horario</dt>
          <dd>
            {g.horario ? `${nombreDia(g.horario.dia)}, ${formatHora(g.horario.inicio)} a ${formatHora(g.horario.fin)}` : "Por confirmar"}
          </dd>
        </div>
      </dl>
      {(!g.horario || !g.horario.confirmado) && (
        <div className="mt-3"><Etiqueta tono="aviso">Horario por confirmar</Etiqueta></div>
      )}
      <Link href={`/grupos/${g.numero}`}
        className="mt-auto inline-flex min-h-11 items-center pt-3 font-bold text-scout underline-offset-4 hover:underline">
        Ver ficha<span className="sr-only"> del grupo {g.numero}</span> <span aria-hidden="true">&nbsp;→</span>
      </Link>
    </article>
  );
}
