import type { Metadata } from "next";
import GaleriaFiltrable from "@/components/GaleriaFiltrable";
import Icono from "@/components/Icono";
import { Cabecera, Seccion } from "@/components/ui";
import { getGaleriaPublica } from "@/lib/contenido";

export const metadata: Metadata = { title: "Galería", description: "Fotos de las actividades de las ramas y organizaciones del movimiento scout." };

export default async function PaginaGaleria() {
  const albumes = await getGaleriaPublica();
  return (
    <>
      <Cabecera etiqueta="Galería" titulo="Galería de actividades"
        bajada="Fotos de campamentos, servicios y encuentros. Cada foto se revisa antes de publicarse para proteger a niñas, niños y jóvenes." />
      <Seccion>
        {albumes.length > 0 ? (
          <GaleriaFiltrable albumes={albumes.map((a) => ({
            id: a.id, titulo: a.titulo, fecha: a.fecha, espacioId: a.espacioId, espacioNombre: a.espacioNombre,
            evento: a.evento, portada: a.fotos[0], cantidad: a.fotos.length,
          }))} />
        ) : (
          <div className="tarjeta flex gap-5 p-5 sm:p-8">
            <Icono nombre="actividad" className="size-12 shrink-0 text-scout max-sm:hidden" />
            <div>
              <h2 className="titulo-bloque sm:text-2xl">Todavía no hay álbumes publicados</h2>
              <p className="mt-2 max-w-[60ch] text-gris">Las ramas y organizaciones suben sus fotos desde el panel y el nivel nacional las revisa antes de mostrarlas aquí.</p>
            </div>
          </div>
        )}
      </Seccion>
    </>
  );
}
