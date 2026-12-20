// Piezas de interfaz compartidas por varias páginas.
import Link from "next/link";
import type { CategoriaEvento, Evento, Pregunta, Rama } from "@/types";
import { formatRango, textoSobre } from "@/lib/formato";

export function Cabecera({ titulo, bajada, etiqueta, color = "#4b12a3" }:
  { titulo: string; bajada?: string; etiqueta?: string; color?: string }) {
  const texto = textoSobre(color);
  return (
    <section style={{ backgroundColor: color, color: texto }}>
      <div className="contenedor py-10 sm:py-14">
        {etiqueta && <p className="font-titulo text-sm font-bold uppercase tracking-wider opacity-90">{etiqueta}</p>}
        <h1 className="mt-1 text-3xl font-extrabold sm:text-5xl">{titulo}</h1>
        {bajada && <p className="mt-3 max-w-2xl text-lg opacity-95">{bajada}</p>}
      </div>
    </section>
  );
}

export function Seccion({ titulo, id, children, accion, className = "" }:
  { titulo?: string; id?: string; children: React.ReactNode; accion?: { texto: string; href: string }; className?: string }) {
  return (
    <section id={id} className={`contenedor mt-12 ${className}`} aria-labelledby={titulo && id ? `${id}-titulo` : undefined}>
      {(titulo || accion) && (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          {titulo && <h2 id={id ? `${id}-titulo` : undefined} className="text-2xl font-extrabold text-tinta sm:text-3xl">{titulo}</h2>}
          {accion && (
            <Link href={accion.href} className="inline-flex min-h-11 items-center font-bold text-scout underline-offset-4 hover:underline">
              {accion.texto} <span aria-hidden="true">&nbsp;→</span>
            </Link>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

export function PuntoColor({ color, className = "h-3 w-3" }: { color: string; className?: string }) {
  // El anillo hace visible el punto aunque el color sea muy claro (p. ej. Mundo Mejor).
  return <span className={`inline-block shrink-0 rounded-full ring-1 ring-black/25 ${className}`} style={{ backgroundColor: color }} aria-hidden="true" />;
}

export function Etiqueta({ children, tono = "neutro" }: { children: React.ReactNode; tono?: "neutro" | "aviso" | "ok" | "scout" }) {
  const tonos = {
    neutro: "bg-gray-100 text-gray-800",
    aviso: "bg-amber-100 text-amber-900",
    ok: "bg-green-100 text-green-900",
    scout: "bg-scout-claro text-scout",
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${tonos[tono]}`}>{children}</span>;
}

export function TarjetaEvento({ evento, categoria, conAnio = false }:
  { evento: Evento; categoria?: CategoriaEvento; conAnio?: boolean }) {
  return (
    <article className="flex gap-3 rounded-2xl border border-black/10 bg-white p-4">
      <PuntoColor color={categoria?.color ?? "#999999"} className="mt-1.5 h-3.5 w-3.5" />
      <div className="min-w-0">
        <h3 className="font-titulo font-bold leading-snug text-tinta">{evento.titulo}</h3>
        <p className="mt-1 text-gris">
          {evento.fechaInicio ? formatRango(evento.fechaInicio, evento.fechaFin, conAnio) : `Fechas por confirmar${evento.anio ? ` · ${evento.anio}` : ""}`}
          {evento.lugar && ` · ${evento.lugar}`}
        </p>
        {categoria && <p className="mt-1 text-sm text-gris">{categoria.nombre}</p>}
        {evento.descripcion && <p className="mt-2 text-sm">{evento.descripcion}</p>}
        {evento.inscripcionUrl && (
          <a href={evento.inscripcionUrl} target="_blank" rel="noopener noreferrer" className="btn mt-3 bg-scout text-white">
            Inscríbete
          </a>
        )}
      </div>
    </article>
  );
}

export function TarjetaRama({ rama }: { rama: Rama }) {
  const texto = textoSobre(rama.color);
  return (
    <Link href={`/ramas/${rama.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-black/10 bg-white transition-shadow hover:shadow-lg">
      <div className="px-5 py-4" style={{ backgroundColor: rama.color, color: texto }}>
        <p className="text-sm font-bold">
          {rama.edadMin} a {rama.edadMax} años{!rama.edadConfirmada && " · por confirmar"}
        </p>
        <h3 className="text-2xl font-extrabold">{rama.nombre}</h3>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-gris">{rama.resumen}</p>
        <span className="mt-auto inline-flex min-h-11 items-center pt-3 font-bold text-scout group-hover:underline">
          Conoce {rama.nombre} <span aria-hidden="true">&nbsp;→</span>
        </span>
      </div>
    </Link>
  );
}

export function ListaPreguntas({ preguntas }: { preguntas: Pregunta[] }) {
  return (
    <div className="divide-y divide-black/10 rounded-2xl border border-black/10 bg-white">
      {preguntas.map((p) => (
        <details key={p.pregunta} className="group p-1">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 font-titulo font-bold text-tinta hover:bg-scout-claro">
            {p.pregunta}
            <span className="text-xl text-scout transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="px-4 pb-4 text-gris">{p.respuesta ?? "Por confirmar. Escríbenos y te damos la información."}</p>
        </details>
      ))}
    </div>
  );
}

export function BotonExterno({ href, children, variante = "primario" }:
  { href: string; children: React.ReactNode; variante?: "primario" | "secundario" }) {
  const clases = variante === "primario"
    ? "bg-scout text-white hover:bg-scout-oscuro"
    : "border-2 border-scout text-scout hover:bg-scout-claro";
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`btn ${clases}`}>
      {children}
      <span className="sr-only"> (se abre en otra pestaña)</span>
    </a>
  );
}
