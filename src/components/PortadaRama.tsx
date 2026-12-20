import type { InsigniaId } from "@/lib/insignias";
import type { Foto as TipoFoto } from "@/types";
import Foto from "./Foto";
import Insignia from "./Insignia";
import SubnavRamas from "./SubnavRamas";
import { Migas } from "./ui";

/** Encabezado de las páginas de rama: insignia, nombre, texto y foto. */
export default function PortadaRama({ href, nombre, antetitulo, insignia, altInsignia, foto, children }:
  { href: string; nombre: string; antetitulo: string; insignia: InsigniaId; altInsignia: string; foto: TipoFoto; children: React.ReactNode }) {
  return (
    <>
      <SubnavRamas actual={href} />
      <Migas ruta={[{ titulo: "Ramas", href: "/ramas" }, { titulo: nombre }]} />
      <section className="contenedor grid items-center gap-x-14 gap-y-8 pb-12 pt-8 lg:grid-cols-[auto_1.2fr_1fr] lg:pb-18">
        <div className="flex size-32 items-center justify-center rounded-lg bg-scout-claro lg:size-55">
          <Insignia id={insignia} alt={altInsignia} preload className="size-[82%] object-contain" />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-4">
          <p className="antetitulo">Nuestras ramas · {antetitulo}</p>
          <h1 className="titulo-pagina">{nombre}</h1>
          {children}
        </div>
        <Foto foto={foto} sizes="(width >= 64rem) 33vw, 100vw" className="relative min-h-60 rounded-lg lg:min-h-75" />
      </section>
    </>
  );
}
