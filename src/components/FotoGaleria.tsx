import type { ImagenPublica } from "@/types";

// Foto ya optimizada al subirla (WebP en 480 y 1600 px, sin metadatos): se sirve tal cual desde
// Supabase Storage con srcset, sin pasar por el optimizador de imágenes de Vercel.
export default function FotoGaleria({ imagen, sizes, className = "", prioridad = false }:
  { imagen: ImagenPublica; sizes: string; className?: string; prioridad?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ya optimizada; ver comentario arriba
    <img src={imagen.src} srcSet={`${imagen.mini} 480w, ${imagen.src} ${imagen.ancho}w`} sizes={sizes}
      alt={imagen.alt} width={imagen.ancho} height={imagen.alto}
      loading={prioridad ? "eager" : "lazy"} fetchPriority={prioridad ? "high" : undefined} decoding="async"
      className={`bg-lavanda object-cover ${className}`} />
  );
}
