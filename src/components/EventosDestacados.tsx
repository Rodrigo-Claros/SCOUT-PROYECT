import { cacheLife } from "next/cache";
import { getCategoriasEventos, getEventos, getEventosSinFecha } from "@/lib/data";
import { hoyEnElSalvador } from "@/lib/formato";
import PanelEventos from "./PanelEventos";

// La fecha de hoy se lee dentro de "use cache": se calcula al generar la
// página y se renueva sola, en lugar de en cada visita.
export default async function EventosDestacados() {
  "use cache";
  cacheLife("hours");
  const hoy = hoyEnElSalvador();
  const anunciados = getEventosSinFecha().filter((e) => (e.anio ?? 0) > Number(hoy.slice(0, 4)));
  return (
    <PanelEventos hoyServidor={hoy} eventos={getEventos().filter((e) => e.fechaInicio)} anunciados={anunciados}
      categorias={getCategoriasEventos()} />
  );
}
