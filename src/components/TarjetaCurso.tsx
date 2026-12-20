import type { Curso } from "@/types";
import { formatFecha } from "@/lib/formato";
import Icono from "./Icono";
import { BotonExterno, EstadoDeCurso } from "./ui";

const MODALIDAD = { virtual: "Virtual", presencial: "Presencial", mixta: "Mixta" };

export default function TarjetaCurso({ curso: c, nivel: Titulo = "h3" }: { curso: Curso; nivel?: "h3" | "h4" }) {
  const datos: [string, string][] = [
    ["Fecha", c.fecha ? formatFecha(c.fecha) : "Por confirmar"],
    ["Modalidad", c.modalidad ? MODALIDAD[c.modalidad] : "Por confirmar"],
  ];
  if (c.otorga) datos.push(["Otorga", c.otorga]);
  if (c.requisitos.length) datos.push(["Requisitos", c.requisitos.join(" · ")]);
  if (c.participantes2025 !== null) datos.push(["En 2025", `${c.participantes2025} participantes`]);

  return (
    <article className="tarjeta flex flex-col overflow-hidden">
      <div className="flex items-start justify-between bg-lavanda p-3.5 text-scout-medio">
        <EstadoDeCurso estado={c.estado} />
        <Icono nombre="cursos" className="size-12" grosor={1.2} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5.5">
        <p className="text-sm font-bold uppercase tracking-[0.06em] text-scout-medio">
          {c.tipo ?? (c.nivel ? `Nivel ${c.nivel}` : "Formación")}{c.obligatorio && c.tipo !== "Requisito" && " · Obligatorio"}
        </p>
        <Titulo className="titulo-bloque text-[1.4375rem]">{c.nombre}</Titulo>
        {c.descripcion && <p className="text-base text-gris">{c.descripcion}</p>}
        <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1 border-t border-neutro pt-3 text-[0.9375rem]">
          {datos.map(([t, v]) => (
            <div key={t} className="contents"><dt className="text-gris">{t}</dt><dd className="font-semibold">{v}</dd></div>
          ))}
        </dl>
        <div className="mt-auto pt-2">
          {c.inscripcionUrl
            ? <BotonExterno href={c.inscripcionUrl}>Inscribirse</BotonExterno>
            : <p className="flex min-h-11 items-center text-[0.9375rem] text-gris">Formulario de inscripción por confirmar</p>}
        </div>
      </div>
    </article>
  );
}
