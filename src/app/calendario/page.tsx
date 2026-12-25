import type { Metadata } from "next";
import Calendario from "@/components/Calendario";
import { BotonExterno, Cabecera, Seccion } from "@/components/ui";
import { getEventosSitio, getHoySV } from "@/lib/contenido";
import { getCategoriasEventos, getDocumentos, getEventosSinFecha } from "@/lib/data";

export const metadata: Metadata = { title: "Calendario", description: "Eventos nacionales e internacionales del movimiento scout." };

export default async function PaginaCalendario() {
  const eventos = (await getEventosSitio()).filter((e) => e.fechaInicio);
  const hoy = await getHoySV();
  const anios = [...new Set(eventos.map((e) => e.fechaInicio!.slice(0, 4)))];
  const pdf = getDocumentos({ categoria: "calendario", soloVigentes: true })[0];

  return (
    <>
      <Cabecera etiqueta="Calendario" titulo={`Calendario ${anios.join(" – ")}`}
        bajada="Todos los eventos por mes, en lista o en calendario. Cada color indica la rama o el tipo de evento." />
      <Seccion>
        {pdf && (
          <div className="mb-8 flex flex-col gap-3 rounded-lg bg-scout-claro p-5 sm:flex-row sm:items-center sm:justify-between">
            <p><strong>{pdf.titulo}</strong> en versión imprimible.</p>
            <BotonExterno href={pdf.url}>Descargar PDF</BotonExterno>
          </div>
        )}
        <Calendario eventos={eventos} sinFecha={getEventosSinFecha()} categorias={getCategoriasEventos()} hoyServidor={hoy} />
      </Seccion>
    </>
  );
}
