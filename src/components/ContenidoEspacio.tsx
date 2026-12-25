import Link from "next/link";
import EnlaceNoticia from "@/components/EnlaceNoticia";
import FotoGaleria from "@/components/FotoGaleria";
import Icono from "@/components/Icono";
import { Seccion } from "@/components/ui";
import { getFotosDestacadas, getPublicacionesPanel } from "@/lib/contenido";
import { formatFecha, TIPO_NOTICIA } from "@/lib/formato";

// Bloques con lo publicado desde el panel por una rama u organización.
// Si todavía no hay nada publicado, no muestran nada: la página queda como siempre.

export async function NoticiasEspacio({ espacioId, nombre, fondo = "blanco" }:
  { espacioId: string; nombre: string; fondo?: "blanco" | "lavanda" }) {
  const noticias = (await getPublicacionesPanel()).filter((n) => n.espacioId === espacioId).slice(0, 3);
  if (!noticias.length) return null;
  return (
    <Seccion id="noticias-espacio" fondo={fondo} etiqueta="Noticias" titulo={`Noticias de ${nombre}`} accion={{ texto: "Todas las noticias", href: "/noticias" }}>
      <ul className="grid gap-5 md:grid-cols-3">
        {noticias.map((n) => (
          <li key={n.id} className="tarjeta overflow-hidden">
            <EnlaceNoticia noticia={n} className="group block">
              {n.portada
                ? <FotoGaleria imagen={n.portada} sizes="(width >= 48rem) 33vw, 100vw" className="aspect-video w-full" />
                : <span className="flex aspect-video items-center justify-center bg-[#cfc5de] text-scout"><Icono nombre="noticias" grosor={1} className="size-16 opacity-60" /></span>}
              <span className="block p-5">
                <span className="block text-sm font-bold uppercase tracking-[0.04em] text-scout-medio">{TIPO_NOTICIA[n.tipo]} · {formatFecha(n.fecha)}</span>
                <span className="titulo-bloque mt-1.5 block group-hover:underline">{n.titulo}</span>
                {n.resumen && <span className="mt-2 line-clamp-3 block text-base text-gris">{n.resumen}</span>}
              </span>
            </EnlaceNoticia>
          </li>
        ))}
      </ul>
    </Seccion>
  );
}

export async function FotosEspacio({ espacioId, nombre, fondo = "blanco" }:
  { espacioId: string; nombre: string; fondo?: "blanco" | "lavanda" }) {
  const fotos = await getFotosDestacadas(espacioId, 5);
  if (!fotos.length) return null;
  return (
    <Seccion id="fotos-espacio" fondo={fondo} etiqueta="Galería" titulo={`Fotos de ${nombre}`} accion={{ texto: "Ver la galería", href: `/galeria?espacio=${espacioId}` }}>
      <ul className="grid auto-rows-[8rem] grid-cols-2 gap-1.5 lg:auto-rows-[13.75rem] lg:grid-cols-4 lg:gap-2">
        {fotos.map((f, i) => (
          <li key={f.id} className={i === 0 ? "col-span-2 row-span-2" : ""}>
            <FotoGaleria imagen={f} sizes={i === 0 ? "50vw" : "25vw"} className="size-full rounded-sm" />
          </li>
        ))}
      </ul>
      <p className="mt-4"><Link href={`/galeria?espacio=${espacioId}`} className="enlace">Ver todos los álbumes de {nombre} <span aria-hidden="true">→</span></Link></p>
    </Seccion>
  );
}
