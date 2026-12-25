import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticuloPublicacion from "@/components/ArticuloPublicacion";
import { getPublicacion, getPublicacionesPanel } from "@/lib/contenido";
import { textoPlano } from "@/lib/texto-enriquecido";

// Publicaciones hechas en el panel. Las del sitio anterior siguen enlazando a su dirección original.
// Las nuevas se generan la primera vez que alguien las visita y quedan en caché hasta que cambian.

const SIN_PUBLICACIONES = "sin-publicaciones";

// Contenido editable desde el panel: tras publicar o aprobar, la primera visita espera la versión
// nueva en vez de recibir una versión provisional mientras se regenera (Partial Prefetching).
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const lista = await getPublicacionesPanel();
  // Con Cache Components hace falta al menos un parámetro: si aún no hay publicaciones, uno de muestra.
  return lista.length ? lista.slice(0, 50).map((p) => ({ slug: p.slug })) : [{ slug: SIN_PUBLICACIONES }];
}

export async function generateMetadata({ params }: PageProps<"/noticias/[slug]">): Promise<Metadata> {
  const p = await getPublicacion((await params).slug);
  if (!p) return { title: "Publicación no encontrada" };
  const descripcion = p.resumen ?? (textoPlano(p.cuerpo).slice(0, 160) || undefined);
  return {
    title: p.titulo, description: descripcion,
    openGraph: { title: p.titulo, description: descripcion, type: "article", publishedTime: p.publicadoEn,
      images: p.portada ? [{ url: p.portada.src, width: p.portada.ancho, height: p.portada.alto, alt: p.portada.alt }] : undefined },
  };
}

export default async function PaginaPublicacion({ params }: PageProps<"/noticias/[slug]">) {
  const { slug } = await params;
  const p = slug === SIN_PUBLICACIONES ? null : await getPublicacion(slug);
  if (!p) notFound();
  return (
    <ArticuloPublicacion a={{
      titulo: p.titulo, subtitulo: p.subtitulo, resumen: p.resumen, cuerpo: p.cuerpo, tipo: p.tipo,
      fecha: p.fecha, espacioNombre: p.espacioNombre, portada: p.portada ?? null,
    }} />
  );
}
