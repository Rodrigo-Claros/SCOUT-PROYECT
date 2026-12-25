import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cabecera, Seccion } from "@/components/ui";
import VisorFotos from "@/components/VisorFotos";
import { getGaleriaPublica } from "@/lib/contenido";
import { formatFecha } from "@/lib/formato";

const SIN_ALBUMES = "sin-albumes";

// Contenido editable desde el panel: tras publicar o aprobar, la primera visita espera la versión
// nueva en vez de recibir una versión provisional mientras se regenera (Partial Prefetching).
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const albumes = await getGaleriaPublica();
  return albumes.length ? albumes.slice(0, 50).map((a) => ({ id: a.id })) : [{ id: SIN_ALBUMES }];
}

async function album(id: string) {
  return (await getGaleriaPublica()).find((a) => a.id === id) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/galeria/[id]">): Promise<Metadata> {
  const a = await album((await params).id);
  return a ? { title: a.titulo, description: a.descripcion ?? `Fotos de ${a.espacioNombre}` } : { title: "Álbum no encontrado" };
}

export default async function PaginaAlbum({ params }: PageProps<"/galeria/[id]">) {
  const a = await album((await params).id);
  if (!a) notFound();
  return (
    <>
      <Cabecera etiqueta={a.titulo} titulo={a.titulo} ruta={[{ titulo: "Galería", href: "/galeria" }, { titulo: a.titulo }]}
        bajada={[`${a.espacioNombre} · ${formatFecha(a.fecha)}`, a.descripcion].filter(Boolean).join(". ")} />
      <Seccion>
        {a.evento && <p className="mb-6 text-gris">Del evento <Link href="/calendario" className="enlace">{a.evento.titulo}</Link></p>}
        <VisorFotos fotos={a.fotos} />
      </Seccion>
    </>
  );
}
