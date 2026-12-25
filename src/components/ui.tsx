// Piezas de interfaz compartidas por varias páginas.
import Link from "next/link";
import type { CategoriaEvento, Curso, Distintivo, Evento, EstadoCurso, Foto as TipoFoto, Pregunta, RamaMenu } from "@/types";
import { formatRango } from "@/lib/formato";
import Foto from "./Foto";
import Insignia from "./Insignia";

export function Migas({ ruta }: { ruta: { titulo: string; href?: string }[] }) {
  return (
    <nav aria-label="Ruta" className="contenedor pt-4">
      <ol className="flex flex-wrap gap-x-2 text-[0.9375rem] text-gris">
        {[{ titulo: "Inicio", href: "/" }, ...ruta].map((p, i) => (
          <li key={p.titulo} className="flex gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {p.href
              ? <Link href={p.href} className="text-scout underline underline-offset-4 hover:text-scout-oscuro">{p.titulo}</Link>
              : <span aria-current="page">{p.titulo}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Cabecera({ titulo, bajada, etiqueta, ruta }:
  { titulo: string; bajada?: string; etiqueta: string; ruta?: { titulo: string; href?: string }[] }) {
  return (
    <div className="border-b border-borde bg-scout-claro">
      <Migas ruta={ruta ?? [{ titulo: etiqueta }]} />
      <div className="contenedor pb-12 pt-8 lg:pb-16 lg:pt-10">
        <p className="antetitulo">{etiqueta}</p>
        <h1 className="titulo-pagina mt-3 max-w-[20ch]">{titulo}</h1>
        {bajada && <p className="mt-5 max-w-[62ch] text-lg lg:text-xl">{bajada}</p>}
      </div>
    </div>
  );
}

/** Título de sección con antetítulo, bajada y enlace a la derecha. */
export function TituloSeccion({ etiqueta, titulo, id, bajada, accion }:
  { etiqueta?: string; titulo: string; id?: string; bajada?: string; accion?: { texto: string; href: string } }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
      <div className="max-w-3xl">
        {etiqueta && <p className="antetitulo mb-3">{etiqueta}</p>}
        <h2 id={id} className="titulo-seccion">{titulo}</h2>
        {bajada && <p className="mt-3 text-gris">{bajada}</p>}
      </div>
      {accion && <Link href={accion.href} className="enlace">{accion.texto} <span aria-hidden="true">→</span></Link>}
    </div>
  );
}

/** Banda a todo el ancho. Las secciones alternan fondo blanco y lavanda. */
export function Seccion({ titulo, etiqueta, bajada, id, children, accion, fondo = "blanco" }:
  { titulo?: string; etiqueta?: string; bajada?: string; id?: string; children: React.ReactNode;
    accion?: { texto: string; href: string }; fondo?: "blanco" | "lavanda" }) {
  const idTitulo = titulo && id ? `${id}-titulo` : undefined;
  return (
    <section id={id} aria-labelledby={idTitulo} className={fondo === "lavanda" ? "bg-scout-claro" : "bg-white"}>
      <div className="contenedor py-10 lg:py-18">
        {titulo && (
          <div className="mb-6 lg:mb-8">
            <TituloSeccion etiqueta={etiqueta} titulo={titulo} id={idTitulo} bajada={bajada} accion={accion} />
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/** Franja morada de cierre con un llamado a la acción. */
export function Llamado({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="sobre-morado bg-scout text-white">
      <div className="contenedor flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-12 lg:py-14">
        <h2 className="max-w-[24ch] text-[1.625rem] font-extrabold leading-[1.1] font-stretch-[112%] lg:text-[2.125rem]">{titulo}</h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">{children}</div>
      </div>
    </section>
  );
}

export function PuntoColor({ color, className = "size-3" }: { color: string; className?: string }) {
  // El anillo hace visible el punto aunque el color sea muy claro (p. ej. Mundo Mejor).
  return <span className={`inline-block shrink-0 rounded-full ring-1 ring-black/30 ${className}`} style={{ backgroundColor: color }} aria-hidden="true" />;
}

const TONOS = {
  solido: "border-transparent bg-scout text-white",
  medio: "border-transparent bg-scout-medio text-white",
  lavanda: "border-transparent bg-lavanda text-scout",
  neutro: "border-transparent bg-neutro text-gris",
  pendiente: "border-dashed border-scout bg-white text-scout",
};
export function Etiqueta({ children, tono = "neutro" }: { children: React.ReactNode; tono?: keyof typeof TONOS }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border-[1.5px] px-3 py-0.5 text-sm font-bold ${TONOS[tono]}`}>
      {children}
    </span>
  );
}

const ESTADO_CURSO: Record<EstadoCurso, { texto: string; tono: keyof typeof TONOS }> = {
  proximamente: { texto: "Próximamente", tono: "lavanda" },
  abierto: { texto: "Inscripciones abiertas", tono: "solido" },
  "en-curso": { texto: "En curso", tono: "medio" },
  finalizado: { texto: "Finalizado", tono: "neutro" },
};
export function EstadoDeCurso({ estado }: { estado: Curso["estado"] }) {
  const e = estado ? ESTADO_CURSO[estado] : { texto: "Estado por confirmar", tono: "pendiente" as const };
  return <Etiqueta tono={e.tono}>{e.texto}</Etiqueta>;
}

/** Aviso de dato pendiente: borde discontinuo, como en el sistema de diseño. */
export function Pendiente({ children }: { children: React.ReactNode }) {
  return <p className="rounded-sm border-[1.5px] border-dashed border-scout-medio px-4 py-3 text-[0.9375rem] text-gris">{children}</p>;
}

/** Mosaico «PDF» de las listas de documentos. */
export function MosaicoPdf() {
  return (
    <span aria-hidden="true" className="flex h-13 w-11 shrink-0 items-end justify-center rounded-sm bg-lavanda pb-2 text-sm font-bold leading-none text-scout">PDF</span>
  );
}

export function TarjetaEvento({ evento, categoria, conAnio = false }:
  { evento: Evento; categoria?: CategoriaEvento; conAnio?: boolean }) {
  const cancelado = evento.cancelado;
  const insc = evento.inscripcion;
  return (
    <article id={evento.id} className={`tarjeta flex scroll-mt-24 gap-3.5 p-5 ${cancelado ? "bg-neutro" : ""}`}>
      <PuntoColor color={categoria?.color ?? "#8a80a0"} className="mt-1.5 size-3.5" />
      <div className="min-w-0">
        {cancelado && <p className="mb-1.5"><Etiqueta tono="pendiente">Cancelado</Etiqueta></p>}
        <h3 className={`titulo-bloque ${cancelado ? "text-gris line-through decoration-2" : ""}`}>{evento.titulo}</h3>
        <p className="mt-1.5 font-semibold">
          {evento.fechaInicio ? formatRango(evento.fechaInicio, evento.fechaFin, conAnio) : `Fechas por confirmar${evento.anio ? ` · ${evento.anio}` : ""}`}
          {evento.horario && ` · ${evento.horario}`}
          {evento.lugar && ` · ${evento.lugar}`}
        </p>
        {categoria && <p className="text-base text-gris">{categoria.nombre}</p>}
        {cancelado && evento.motivoCancelacion && <p className="mt-2 text-base font-semibold text-scout-oscuro">Motivo: {evento.motivoCancelacion}</p>}
        {evento.descripcion && <p className="mt-2 whitespace-pre-line text-base text-gris">{evento.descripcion}</p>}
        {insc && !cancelado && (
          <p className="mt-2 text-base">
            <strong>Inscripción:</strong>{" "}
            {[insc.detalle, insc.hasta && `hasta el ${formatRango(insc.hasta, null, true)}`, insc.cupos && `${insc.cupos} cupos`].filter(Boolean).join(" · ")}
          </p>
        )}
        {evento.inscripcionUrl && !cancelado && <div className="mt-3"><BotonExterno href={evento.inscripcionUrl}>Inscríbete</BotonExterno></div>}
      </div>
    </article>
  );
}

/** Tarjeta vertical de rama: foto, insignia y nombre sobre velo morado. */
export function TarjetaRama({ rama: r, foto, tono }: { rama: RamaMenu; foto: TipoFoto; tono?: string }) {
  return (
    <Link href={r.href} className="group relative block h-60 overflow-hidden rounded-sm text-white sm:h-90 lg:h-110">
      <Foto foto={foto} tono={tono} sizes="(width >= 64rem) 20vw, 50vw" className="absolute inset-0 pr-16 sm:pr-20" />
      <span className="absolute right-3 top-3 flex size-14 items-center justify-center rounded-sm bg-white sm:right-4 sm:top-4 sm:size-17">
        <Insignia id={r.insignia} className="size-[85%] object-contain" />
      </span>
      <span className="absolute inset-x-0 bottom-0 flex min-h-24 flex-col justify-end bg-scout-oscuro/80 p-3.5 transition-colors group-hover:bg-scout-oscuro sm:min-h-36 sm:p-5">
        <span className="font-titulo text-xl font-extrabold leading-[1.05] font-stretch-[112%] sm:text-[1.75rem]">{r.nombre}</span>
        <span className="mt-1 text-[0.9375rem] leading-snug text-sobre-morado">{r.detalle}</span>
      </span>
    </Link>
  );
}

/** Lista «título + texto» con separadores: distintivos, datos, etc. */
export function ListaDistintivos({ items }: { items: Distintivo[] }) {
  return (
    <dl>
      {items.map((d) => (
        <div key={d.titulo} className="border-t border-borde py-5">
          <dt className="titulo-bloque">{d.titulo}</dt>
          <dd className="mt-1.5 text-[1.0625rem]">{d.texto}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ListaPreguntas({ preguntas }: { preguntas: Pregunta[] }) {
  return (
    <div className="max-w-4xl border-t-2 border-scout">
      {preguntas.map((p) => (
        <details key={p.pregunta} className="group border-b border-borde">
          <summary className="titulo-bloque flex min-h-14 list-none items-center justify-between gap-4 py-4 hover:underline">
            {p.pregunta}
            <span className="text-2xl text-scout transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="max-w-[65ch] pb-5 text-gris">{p.respuesta ?? "Por confirmar. Escríbenos y te damos la información."}</p>
        </details>
      ))}
    </div>
  );
}

export function BotonExterno({ href, children, variante = "principal" }:
  { href: string; children: React.ReactNode; variante?: "principal" | "secundario" }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`btn ${variante === "principal" ? "btn-principal" : "btn-secundario"}`}>
      {children} <span aria-hidden="true">↗</span>
      <span className="sr-only"> (se abre en otra pestaña)</span>
    </a>
  );
}
