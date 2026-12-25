import { cacheLife, cacheTag } from "next/cache";
import { getEventosSitio } from "@/lib/contenido";
import { getCategoriasEventos, getEventosSinFecha } from "@/lib/data";
import { hoyEnElSalvador } from "@/lib/formato";
import PanelEventos from "./PanelEventos";

// La fecha de hoy se lee dentro de "use cache": se calcula al generar la
// página y se renueva sola, en lugar de en cada visita.
export default async function EventosDestacados() {
  "use cache";
  // Misma etiqueta que los eventos del panel: al publicar uno, este bloque se regenera.
  cacheTag("eventos");
  cacheLife("contenido");
  const hoy = hoyEnElSalvador();
  // Incluye los eventos publicados en el panel (su caché lleva la etiqueta «eventos»).
  const eventos = (await getEventosSitio()).filter((e) => e.fechaInicio);
  const anunciados = getEventosSinFecha().filter((e) => (e.anio ?? 0) > Number(hoy.slice(0, 4)));
  return (
    <PanelEventos hoyServidor={hoy} eventos={eventos} anunciados={anunciados}
      categorias={getCategoriasEventos()} />
  );
}
