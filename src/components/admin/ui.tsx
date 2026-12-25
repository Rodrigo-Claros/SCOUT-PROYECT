// Piezas de interfaz del panel. Usan los mismos tokens y clases del sitio público (globals.css).
import Link from "next/link";
import Icono, { type NombreIcono } from "@/components/Icono";
import { DATOS_ROL, type Rol } from "@/lib/admin/permisos";

const ZONA = "America/El_Salvador";

export function fechaHora(iso: string | null | undefined) {
  if (!iso) return null;
  return new Intl.DateTimeFormat("es-SV", { dateStyle: "medium", timeStyle: "short", timeZone: ZONA }).format(new Date(iso));
}

export function fechaCorta(iso: string | null | undefined) {
  if (!iso) return null;
  const fecha = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  return new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short", year: "numeric", timeZone: ZONA }).format(fecha);
}

/** Título de cada pantalla del panel, con bajada y acciones a la derecha. */
export function CabeceraPanel({ titulo, bajada, children }: { titulo: string; bajada?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-3xl">
        <h1 className="titulo-pagina text-[2rem]! lg:text-[2.5rem]!">{titulo}</h1>
        {bajada && <p className="mt-2 text-gris">{bajada}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

const TONOS_AVISO = {
  info: "border-scout bg-white text-tinta",
  exito: "border-[#1f7a4a] bg-[#eef8f2] text-[#14532d]",
  error: "border-[#b42318] bg-[#fef3f2] text-[#7a1b12]",
};

/** Mensaje en línea. Los errores se anuncian de inmediato a los lectores de pantalla. */
export function Aviso({ tono = "info", titulo, children }:
  { tono?: keyof typeof TONOS_AVISO; titulo?: string; children?: React.ReactNode }) {
  return (
    <div role={tono === "error" ? "alert" : "status"} className={`rounded-md border-l-4 px-4 py-3 ${TONOS_AVISO[tono]}`}>
      {titulo && <p className="font-bold">{titulo}</p>}
      {children && <div className={titulo ? "mt-1" : ""}>{children}</div>}
    </div>
  );
}

export function TarjetaEstadistica({ titulo, valor, detalle, icono, href }:
  { titulo: string; valor: number | null; detalle?: string; icono: NombreIcono; href?: string }) {
  const contenido = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="font-bold text-gris">{titulo}</p>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-lavanda text-scout">
          <Icono nombre={icono} className="size-5" />
        </span>
      </div>
      <p className="mt-2 font-titulo text-[2.5rem] font-extrabold leading-none text-scout-oscuro font-stretch-[112%]">
        {valor ?? "—"}
      </p>
      {detalle && <p className="mt-2 text-[0.9375rem] text-gris">{detalle}</p>}
    </>
  );
  return href
    ? <Link href={href} className="tarjeta block p-5 hover:border-scout">{contenido}</Link>
    : <div className="tarjeta p-5">{contenido}</div>;
}

/** Estado vacío honesto: dice por qué no hay datos y qué hacer. */
export function EstadoVacio({ titulo, children, icono = "archivo" }:
  { titulo: string; children?: React.ReactNode; icono?: NombreIcono }) {
  return (
    <div className="rounded-md border-[1.5px] border-dashed border-[#b3a6c8] bg-white px-5 py-8 text-center">
      <Icono nombre={icono} className="mx-auto size-8 text-scout-medio" />
      <p className="mt-3 font-bold text-scout-oscuro">{titulo}</p>
      {children && <div className="mx-auto mt-1 max-w-[52ch] text-[0.9375rem] text-gris">{children}</div>}
    </div>
  );
}

export function Panel({ titulo, children, accion, id }:
  { titulo: string; children: React.ReactNode; accion?: { texto: string; href: string }; id?: string }) {
  return (
    <section aria-labelledby={id} className="tarjeta p-5 lg:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id={id} className="titulo-bloque">{titulo}</h2>
        {accion && <Link href={accion.href} className="enlace text-[0.9375rem]">{accion.texto} <span aria-hidden="true">→</span></Link>}
      </div>
      {children}
    </section>
  );
}

// Tabla: en pantallas pequeñas cada fila se muestra como tarjeta, con la etiqueta de cada dato.
export function Tabla({ titulo, encabezados, children }: { titulo: string; encabezados: string[]; children: React.ReactNode }) {
  return (
    <div className="tarjeta overflow-hidden">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{titulo}</caption>
        <thead className="bg-scout-claro max-md:sr-only">
          <tr>
            {encabezados.map((e) => (
              <th key={e} scope="col" className="border-b border-borde px-4 py-3 text-[0.9375rem] font-bold text-scout-oscuro">{e}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Fila({ children }: { children: React.ReactNode }) {
  return <tr className="border-b border-borde last:border-b-0 max-md:block max-md:px-4 max-md:py-3">{children}</tr>;
}

export function Celda({ etiqueta, children, principal = false }:
  { etiqueta: string; children: React.ReactNode; principal?: boolean }) {
  return (
    <td data-etiqueta={etiqueta}
      className={`px-4 py-3 align-top max-md:px-0 max-md:py-1 ${principal ? "max-md:block max-md:pb-2" : "max-md:flex max-md:gap-3 max-md:before:min-w-[8.5rem] max-md:before:font-bold max-md:before:text-gris max-md:before:content-[attr(data-etiqueta)]"}`}>
      {principal ? children : <span className="min-w-0">{children}</span>}
    </td>
  );
}

const TONOS_ETIQUETA = {
  morado: "bg-scout text-white",
  lavanda: "bg-lavanda text-scout",
  verde: "bg-[#e3f4ea] text-[#14532d]",
  gris: "bg-neutro text-gris",
  naranja: "bg-[#fdebdc] text-[#8a3606]",
  rojo: "bg-[#fde7e5] text-[#7a1b12]",
};

export function Pastilla({ children, tono = "gris" }: { children: React.ReactNode; tono?: keyof typeof TONOS_ETIQUETA }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-bold ${TONOS_ETIQUETA[tono]}`}>
      {children}
    </span>
  );
}

export function EtiquetaRol({ rol }: { rol: Rol }) {
  const tono = rol === "admin_nacional" ? "morado" : rol === "coordinador_rama" ? "lavanda" : "naranja";
  return <Pastilla tono={tono}>{DATOS_ROL[rol].nombre}</Pastilla>;
}

export function EstadoCuenta({ activo }: { activo: boolean }) {
  return activo
    ? <Pastilla tono="verde"><span aria-hidden="true" className="size-2 rounded-full bg-[#1f7a4a]" />Activa</Pastilla>
    : <Pastilla tono="gris"><span aria-hidden="true" className="size-2 rounded-full bg-gris" />Desactivada</Pastilla>;
}

// Estados con los nombres que usa el equipo. Las publicaciones van en femenino, los eventos en masculino.
export const ESTADOS_CONTENIDO = {
  borrador: { texto: "Borrador", tono: "gris" },
  en_revision: { texto: "Pendiente de aprobación", tono: "naranja" },
  programado: { texto: "Programada", tono: "lavanda" },
  publicado: { texto: "Publicada", tono: "verde" },
  rechazado: { texto: "Rechazada", tono: "rojo" },
  archivado: { texto: "Archivada", tono: "gris" },
} as const;

export const ESTADOS_EVENTO = {
  ...ESTADOS_CONTENIDO,
  programado: { texto: "Programado", tono: "lavanda" },
  publicado: { texto: "Publicado", tono: "verde" },
  rechazado: { texto: "Rechazado", tono: "rojo" },
  archivado: { texto: "Archivado", tono: "gris" },
} as const;

export const ESTADOS_FOTO = {
  pendiente: { texto: "Por revisar", tono: "naranja" },
  aprobada: { texto: "Publicada", tono: "verde" },
  rechazada: { texto: "No aprobada", tono: "rojo" },
} as const;

export function EstadoPastilla({ estado, tipo = "publicacion" }:
  { estado: keyof typeof ESTADOS_CONTENIDO; tipo?: "publicacion" | "evento" }) {
  const e = (tipo === "evento" ? ESTADOS_EVENTO : ESTADOS_CONTENIDO)[estado];
  return <Pastilla tono={e.tono}>{e.texto}</Pastilla>;
}

/** Iniciales para el avatar del perfil. */
export const iniciales = (nombre: string) =>
  nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");

export function Avatar({ nombre, className = "size-10 text-base" }: { nombre: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-lavanda font-bold text-scout ${className}`}>
      {iniciales(nombre)}
    </span>
  );
}
