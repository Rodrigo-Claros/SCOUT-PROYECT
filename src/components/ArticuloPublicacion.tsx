import FotoGaleria from "@/components/FotoGaleria";
import TextoEnriquecido from "@/components/TextoEnriquecido";
import { Migas } from "@/components/ui";
import { formatFecha, TIPO_NOTICIA } from "@/lib/formato";
import type { ImagenPublica, Noticia } from "@/types";

export interface DatosArticulo {
  titulo: string; subtitulo: string | null; resumen: string | null; cuerpo: string | null;
  tipo: Noticia["tipo"]; fecha: string | null; espacioNombre: string; portada: ImagenPublica | null;
}

/** Página de una publicación. La usan /noticias/[slug] y la vista previa del panel. */
export default function ArticuloPublicacion({ a, migas = true }: { a: DatosArticulo; migas?: boolean }) {
  return (
    <article>
      <header className="border-b border-borde bg-scout-claro">
        {migas && <Migas ruta={[{ titulo: "Noticias", href: "/noticias" }, { titulo: a.titulo }]} />}
        <div className="contenedor pb-10 pt-6 lg:pb-14">
          <p className="text-sm font-bold uppercase tracking-[0.04em] text-scout-medio">
            {TIPO_NOTICIA[a.tipo]}{a.fecha && <> · <time dateTime={a.fecha}>{formatFecha(a.fecha)}</time></>} · {a.espacioNombre}
          </p>
          <h1 className="titulo-display mt-3 max-w-[22ch] text-[2.25rem] lg:text-[3.5rem]">{a.titulo}</h1>
          {a.subtitulo && <p className="mt-4 max-w-[50ch] text-xl font-semibold text-scout-oscuro lg:text-2xl">{a.subtitulo}</p>}
        </div>
      </header>
      <div className="contenedor py-10 lg:py-14">
        {a.portada && (
          <figure className="mb-10 max-w-[64rem]">
            <FotoGaleria imagen={a.portada} prioridad sizes="(width >= 64rem) 64rem, 100vw" className="aspect-video w-full rounded-lg" />
          </figure>
        )}
        {a.resumen && <p className="mb-8 max-w-[60ch] border-l-4 border-scout pl-5 text-xl text-scout-oscuro">{a.resumen}</p>}
        <TextoEnriquecido fuente={a.cuerpo} />
      </div>
    </article>
  );
}
