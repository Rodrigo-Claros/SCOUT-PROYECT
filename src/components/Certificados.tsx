import type { Certificado } from "@/types";
import Icono from "./Icono";
import { BotonExterno } from "./ui";

/** Los tres certificados en línea que se exigen para campamentos nacionales. */
export default function Certificados({ certificados }: { certificados: Certificado[] }) {
  return (
    <div className="overflow-hidden rounded-lg border-2 border-scout">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-scout px-4 py-3.5 text-white sm:px-6 sm:py-4.5">
        <h3 className="flex items-center gap-3 text-lg font-bold leading-tight font-stretch-[110%] sm:text-[1.375rem]">
          <Icono nombre="excursion" grosor={2} className="size-6.5" />
          Certificados obligatorios para campamentos nacionales
        </h3>
        <p className="text-base text-sobre-morado">Los tres son en línea, en plataformas externas</p>
      </div>
      <ol className="grid divide-borde bg-white max-lg:divide-y lg:grid-cols-3 lg:divide-x">
        {certificados.map((c, i) => (
          <li key={c.id} className="flex flex-col items-start gap-2.5 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lavanda font-titulo text-lg font-extrabold text-scout">{i + 1}</span>
              <p className="text-sm font-bold uppercase leading-snug tracking-[0.06em] text-scout-medio">{c.emisor}</p>
            </div>
            <h4 className="titulo-bloque sm:text-[1.4375rem]">{c.nombre}</h4>
            <p className="text-base text-gris">{c.descripcion}</p>
            <p className="mb-1 text-[0.9375rem]"><strong>Plataforma:</strong> {c.plataforma}</p>
            <div className="mt-auto"><BotonExterno href={c.url}>{c.accion}</BotonExterno></div>
          </li>
        ))}
      </ol>
    </div>
  );
}
