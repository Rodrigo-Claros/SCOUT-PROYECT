import type { Metadata } from "next";
import Link from "next/link";
import EnlaceNoticia from "@/components/EnlaceNoticia";
import { Cabecera, Seccion } from "@/components/ui";
import { getNoticiasSitio } from "@/lib/contenido";
import { formatFecha, resumenLegible, TIPO_NOTICIA } from "@/lib/formato";

export const metadata: Metadata = { title: "Noticias", description: "Noticias, convocatorias y publicaciones de la asociación." };

export default async function Noticias() {
  const porAnio = Map.groupBy(await getNoticiasSitio(), (n) => n.fecha.slice(0, 4));
  return (
    <>
      <Cabecera etiqueta="Noticias" titulo="Lo que pasa en el movimiento"
        bajada="Noticias, convocatorias y documentos publicados por la asociación, del más reciente al más antiguo." />
      <Seccion>
        <p className="mb-8 text-gris">¿Buscas fotos de las actividades? <Link href="/galeria" className="enlace">Visita la galería</Link></p>
        <div className="space-y-12">
          {[...porAnio].map(([anio, noticias]) => (
            <section key={anio} aria-labelledby={`anio-${anio}`} className="grid gap-x-12 border-t-2 border-scout lg:grid-cols-[10rem_1fr]">
              <h2 id={`anio-${anio}`} className="titulo-seccion pb-2 pt-4">{anio}</h2>
              <ul>
                {noticias.map((n) => (
                  <li key={n.id} className="border-b border-borde py-5">
                    <article>
                      <p className="text-sm font-bold uppercase tracking-[0.04em] text-scout-medio">
                        {TIPO_NOTICIA[n.tipo]} · <time dateTime={n.fecha}>{formatFecha(n.fecha)}</time>
                      </p>
                      <h3 className="titulo-bloque mt-1 text-[1.375rem]">
                        <EnlaceNoticia noticia={n} className="hover:underline">
                          {n.titulo}{!n.interna && <span aria-hidden="true"> ↗</span>}
                        </EnlaceNoticia>
                      </h3>
                      {resumenLegible(n.resumen) && <p className="mt-2 line-clamp-3 max-w-[75ch] text-gris">{n.resumen}</p>}
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Seccion>
    </>
  );
}
