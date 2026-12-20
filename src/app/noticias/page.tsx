import type { Metadata } from "next";
import { Cabecera, Etiqueta, Seccion } from "@/components/ui";
import { getNoticias } from "@/lib/data";
import { formatFecha } from "@/lib/formato";
import type { Noticia } from "@/types";

export const metadata: Metadata = { title: "Noticias", description: "Noticias, convocatorias y publicaciones de la asociación." };

const TIPO: Record<Noticia["tipo"], { texto: string; tono: "scout" | "aviso" | "neutro" }> = {
  noticia: { texto: "Noticia", tono: "scout" },
  convocatoria: { texto: "Convocatoria", tono: "aviso" },
  documento: { texto: "Documento", tono: "neutro" },
};

export default function Noticias() {
  const noticias = getNoticias();
  return (
    <>
      <Cabecera etiqueta="Noticias" titulo="Lo que pasa en el movimiento"
        bajada="Noticias, convocatorias y documentos publicados por la asociación." />
      <Seccion>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {noticias.map((n) => (
            <li key={n.id}>
              <article className="flex h-full flex-col rounded-2xl border border-black/10 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Etiqueta tono={TIPO[n.tipo].tono}>{TIPO[n.tipo].texto}</Etiqueta>
                  <time dateTime={n.fecha} className="text-sm text-gris">{formatFecha(n.fecha)}</time>
                </div>
                <h2 className="mt-3 font-titulo text-lg font-bold leading-snug">{n.titulo}</h2>
                {n.resumen && <p className="mt-2 line-clamp-3 text-gris">{n.resumen}</p>}
                <a href={n.urlOriginal} target="_blank" rel="noopener noreferrer"
                  className="mt-auto inline-flex min-h-11 items-center pt-3 font-bold text-scout underline-offset-4 hover:underline">
                  Leer más<span className="sr-only">: {n.titulo} (se abre en otra pestaña)</span>
                </a>
              </article>
            </li>
          ))}
        </ul>
      </Seccion>
    </>
  );
}
