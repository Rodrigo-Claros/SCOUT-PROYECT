import type { Metadata } from "next";
import { Suspense } from "react";
import Buscador from "@/components/Buscador";
import { Cabecera, Seccion } from "@/components/ui";
import { getEventosPanel, getPublicacionesPanel } from "@/lib/contenido";
import { getIndiceBusqueda } from "@/lib/data";
import { formatFecha } from "@/lib/formato";
import type { ResultadoBusqueda } from "@/types";

/** Índice del sitio más lo publicado desde el panel y la galería. */
async function indiceCompleto(): Promise<ResultadoBusqueda[]> {
  const [publicaciones, eventos] = await Promise.all([getPublicacionesPanel(), getEventosPanel()]);
  return [
    ...publicaciones.map((p) => ({ tipo: "Noticia", titulo: p.titulo, detalle: formatFecha(p.fecha), href: p.urlOriginal, externo: false })),
    ...eventos.map((e) => ({ tipo: "Evento", titulo: e.titulo, detalle: `${e.fechaInicio}${e.cancelado ? " · cancelado" : ""}`, href: "/calendario", externo: false })),
    { tipo: "Página", titulo: "Galería de fotos", detalle: "Álbumes de las actividades", href: "/galeria", externo: false },
    ...getIndiceBusqueda(),
  ];
}

export const metadata: Metadata = { title: "Buscar", description: "Busca cursos, grupos, documentos, noticias y eventos.", robots: { index: false } };

export default async function Buscar() {
  const indice = await indiceCompleto();
  return (
    <>
      <Cabecera etiqueta="Buscar" titulo="Busca en el sitio" />
      <Seccion>
        <Suspense fallback={<p className="text-gris">Cargando el buscador…</p>}>
          <Buscador indice={indice} />
        </Suspense>
      </Seccion>
    </>
  );
}
